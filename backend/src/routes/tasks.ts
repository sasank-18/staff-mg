import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET tasks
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

    const tasks = await prisma.task.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            name: true,
            designation: true,
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });

    return res.json(tasks);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
});

// POST create task (Admin only)
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { title, description, priority, dueDate, employeeId } = req.body;

  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden: Admin access required to assign tasks' });
  }

  if (!title || !dueDate || !employeeId) {
    return res.status(400).json({ message: 'Title, due date, and employee ID are required' });
  }

  try {
    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) {
      return res.status(404).json({ message: 'Assigned employee not found' });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: new Date(dueDate),
        employeeId,
        status: 'PENDING',
      },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'TASK_CREATE',
        details: `Assigned task "${title}" to ${employee.name}`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.status(201).json(task);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
});

// PUT update task
// Admin can update any field. Staff can only update status.
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, priority, dueDate, employeeId, status } = req.body;

  try {
    const task = await prisma.task.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Role-based constraints
    if (req.user?.role === 'STAFF') {
      // Check if task is assigned to this employee
      if (task.employeeId !== req.user.employeeId) {
        return res.status(403).json({ message: 'Forbidden: You can only update your own tasks' });
      }

      // Staff can ONLY update status
      if (!status) {
        return res.status(400).json({ message: 'Status is required for update' });
      }

      if (!['PENDING', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
        return res.status(400).json({ message: 'Invalid task status value' });
      }

      const updatedTask = await prisma.task.update({
        where: { id },
        data: { status },
      });

      // Create activity log
      await prisma.activityLog.create({
        data: {
          action: 'TASK_STATUS_UPDATE',
          details: `Updated task "${task.title}" status to ${status}`,
          userId: req.user?.id,
          userName: task.employee.name,
        },
      });

      return res.json(updatedTask);
    }

    // Admin can update anything
    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        employeeId,
        status,
      },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'TASK_UPDATE',
        details: `Updated task details for "${task.title}"`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json(updatedTask);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
});

// DELETE task (Admin only)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden: Admin access required to delete tasks' });
  }

  try {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await prisma.task.delete({ where: { id } });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'TASK_DELETE',
        details: `Deleted task "${task.title}"`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
});

export default router;
