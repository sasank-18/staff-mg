import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all departments
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: { employees: true },
        },
      },
      orderBy: { name: 'asc' },
    });
    return res.json(departments);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch departments', error: error.message });
  }
});

// GET department by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        employees: true,
      },
    });

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    return res.json(department);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch department', error: error.message });
  }
});

// POST create department (Admin only)
router.post('/', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { name, description, code } = req.body;

  if (!name || !code) {
    return res.status(400).json({ message: 'Name and code are required' });
  }

  try {
    const existingDept = await prisma.department.findFirst({
      where: {
        OR: [{ name }, { code }],
      },
    });

    if (existingDept) {
      return res.status(400).json({ message: 'Department name or code already exists' });
    }

    const department = await prisma.department.create({
      data: {
        name,
        description,
        code: code.toUpperCase(),
      },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'DEPARTMENT_CREATE',
        details: `Created department: ${name} (${code.toUpperCase()})`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.status(201).json(department);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create department', error: error.message });
  }
});

// PUT update department (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, code } = req.body;

  try {
    const department = await prisma.department.findUnique({ where: { id } });
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check unique constraints if name or code changes
    if (name || code) {
      const existingDept = await prisma.department.findFirst({
        where: {
          id: { not: id },
          OR: [
            name ? { name } : {},
            code ? { code: code.toUpperCase() } : {},
          ].filter(item => Object.keys(item).length > 0),
        },
      });

      if (existingDept) {
        return res.status(400).json({ message: 'Department name or code already exists' });
      }
    }

    const updatedDepartment = await prisma.department.update({
      where: { id },
      data: {
        name,
        description,
        code: code ? code.toUpperCase() : undefined,
      },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'DEPARTMENT_UPDATE',
        details: `Updated department: ${updatedDepartment.name}`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json(updatedDepartment);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update department', error: error.message });
  }
});

// DELETE department (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const department = await prisma.department.findUnique({
      where: { id },
      include: { _count: { select: { employees: true } } },
    });

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    if (department._count.employees > 0) {
      return res.status(400).json({
        message: 'Cannot delete department as it has active employees. Reassign employees first.',
      });
    }

    await prisma.department.delete({ where: { id } });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'DEPARTMENT_DELETE',
        details: `Deleted department: ${department.name}`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json({ message: 'Department deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete department', error: error.message });
  }
});

export default router;
