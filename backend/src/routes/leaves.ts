import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all leave requests
// Admin can view all. Staff can only view their own.
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause: any = {};

    if (req.user?.role === 'STAFF') {
      if (!req.user.employeeId) {
        return res.status(400).json({ message: 'Staff user is not associated with an employee record' });
      }
      whereClause.employeeId = req.user.employeeId;
    }

    const leaveRequests = await prisma.leaveRequest.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            name: true,
            designation: true,
            department: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(leaveRequests);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch leave requests', error: error.message });
  }
});

// POST apply for leave (Staff only)
router.post('/apply', authenticate, async (req: AuthRequest, res: Response) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  if (!leaveType || !startDate || !endDate || !reason) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    if (req.user?.role !== 'STAFF' && !req.body.employeeId) {
      return res.status(400).json({ message: 'Admins must specify an employeeId' });
    }

    const targetEmployeeId = req.user?.role === 'STAFF' ? req.user.employeeId : req.body.employeeId;

    if (!targetEmployeeId) {
      return res.status(400).json({ message: 'Employee ID is missing or invalid' });
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        leaveType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        status: 'PENDING',
        employeeId: targetEmployeeId,
      },
    });

    // Create activity log
    const employee = await prisma.employee.findUnique({ where: { id: targetEmployeeId } });
    await prisma.activityLog.create({
      data: {
        action: 'LEAVE_APPLY',
        details: `${employee?.name} applied for ${leaveType} leave from ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}`,
        userId: req.user?.id,
        userName: req.user?.role === 'ADMIN' ? req.user.email : employee?.name,
      },
    });

    return res.status(201).json(leaveRequest);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to apply for leave', error: error.message });
  }
});

// PUT update leave status (Admin only)
router.put('/:id/status', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: 'Invalid or missing status (APPROVED/REJECTED)' });
  }

  try {
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id },
      data: { status },
    });

    // Log the approval or rejection
    await prisma.activityLog.create({
      data: {
        action: `LEAVE_${status}`,
        details: `${status} leave for ${leaveRequest.employee.name} from ${leaveRequest.startDate.toLocaleDateString()} to ${leaveRequest.endDate.toLocaleDateString()}`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json(updatedLeave);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update leave status', error: error.message });
  }
});

export default router;
