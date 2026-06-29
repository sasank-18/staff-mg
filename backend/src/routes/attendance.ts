import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET attendance history
// Admin can view all or filter. Staff can only view their own.
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { date, employeeId } = req.query;

  try {
    const whereClause: any = {};

    // Enforce staff restrictions
    if (req.user?.role === 'STAFF') {
      if (!req.user.employeeId) {
        return res.status(400).json({ message: 'Staff user is not associated with an employee record' });
      }
      whereClause.employeeId = req.user.employeeId;
    } else if (employeeId) {
      whereClause.employeeId = employeeId as string;
    }

    if (date) {
      const targetDate = new Date(date as string);
      // Strip time to match date only
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
      whereClause.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const attendanceRecords = await prisma.attendance.findMany({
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
      orderBy: { date: 'desc' },
    });

    return res.json(attendanceRecords);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch attendance records', error: error.message });
  }
});

// POST mark attendance
// Admin can mark for anyone and any date. Staff can only mark for themselves.
router.post('/mark', authenticate, async (req: AuthRequest, res: Response) => {
  const { employeeId, date, status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Attendance status is required' });
  }

  // Validate status enum
  if (!['PRESENT', 'ABSENT', 'HALF_DAY'].includes(status)) {
    return res.status(400).json({ message: 'Invalid attendance status value' });
  }

  try {
    let targetEmployeeId = employeeId;

    if (req.user?.role === 'STAFF') {
      if (!req.user.employeeId) {
        return res.status(400).json({ message: 'Staff user is not associated with an employee record' });
      }
      targetEmployeeId = req.user.employeeId;
    } else if (!targetEmployeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    // Set date to today if not provided, strip time components
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Find if record already exists for the day
    const existing = await prisma.attendance.findFirst({
      where: {
        employeeId: targetEmployeeId,
        date: targetDate,
      },
    });

    let attendance;
    if (existing) {
      attendance = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status },
      });
    } else {
      attendance = await prisma.attendance.create({
        data: {
          employeeId: targetEmployeeId,
          date: targetDate,
          status,
        },
      });
    }

    // Create activity log
    const employee = await prisma.employee.findUnique({ where: { id: targetEmployeeId } });
    await prisma.activityLog.create({
      data: {
        action: 'ATTENDANCE_MARK',
        details: `Marked ${status} for ${employee?.name} on ${targetDate.toLocaleDateString()}`,
        userId: req.user?.id,
        userName: req.user?.role === 'ADMIN' ? req.user.email : employee?.name,
      },
    });

    return res.json(attendance);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to mark attendance', error: error.message });
  }
});

export default router;
