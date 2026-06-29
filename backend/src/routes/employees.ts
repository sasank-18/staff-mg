import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all employees (with search, department, and status filters)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { search, departmentId, status } = req.query;

  try {
    const whereClause: any = {};

    if (status) {
      whereClause.status = status as string;
    }

    if (departmentId) {
      whereClause.departmentId = departmentId as string;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { employeeId: { contains: search as string, mode: 'insensitive' } },
        { designation: { contains: search as string, mode: 'insensitive' } },
        { user: { email: { contains: search as string, mode: 'insensitive' } } },
      ];
    }

    const employees = await prisma.employee.findMany({
      where: whereClause,
      include: {
        department: true,
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
      orderBy: { employeeId: 'asc' },
    });

    return res.json(employees);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch employees', error: error.message });
  }
});

// GET employee by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        department: true,
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    return res.json(employee);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch employee', error: error.message });
  }
});

// POST create employee (Admin only)
router.post('/', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const {
    employeeId,
    name,
    email,
    password,
    phone,
    departmentId,
    designation,
    joinDate,
    salary,
    status,
    profilePhoto,
  } = req.body;

  if (!employeeId || !name || !email || !departmentId || !designation || !joinDate || salary === undefined) {
    return res.status(400).json({ message: 'Required fields are missing' });
  }

  try {
    // 1. Check if email or employeeId already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const existingEmp = await prisma.employee.findUnique({ where: { employeeId } });
    if (existingEmp) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // 2. Hash password (default password if none provided: 'Staff@123')
    const finalPassword = password || 'Staff@123';
    const hashedPassword = await bcrypt.hash(finalPassword, 10);

    // 3. Create both User and Employee inside a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: 'STAFF',
        },
      });

      const employee = await tx.employee.create({
        data: {
          employeeId,
          name,
          phone,
          designation,
          joinDate: new Date(joinDate),
          salary: parseFloat(salary),
          status: status || 'ACTIVE',
          profilePhoto: profilePhoto || null,
          userId: user.id,
          departmentId,
        },
        include: {
          department: true,
          user: {
            select: { email: true, role: true },
          },
        },
      });

      return employee;
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'EMPLOYEE_CREATE',
        details: `Created employee: ${name} (${employeeId})`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create employee', error: error.message });
  }
});

// PUT update employee (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const {
    name,
    email,
    phone,
    departmentId,
    designation,
    joinDate,
    salary,
    status,
    profilePhoto,
  } = req.body;

  try {
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Update inside a transaction if email is changed
    const updatedEmployee = await prisma.$transaction(async (tx) => {
      if (email && email !== employee.user.email) {
        const existingUser = await tx.user.findUnique({ where: { email } });
        if (existingUser) {
          throw new Error('Email is already in use by another user');
        }
        await tx.user.update({
          where: { id: employee.userId },
          data: { email },
        });
      }

      const emp = await tx.employee.update({
        where: { id },
        data: {
          name,
          phone,
          designation,
          joinDate: joinDate ? new Date(joinDate) : undefined,
          salary: salary !== undefined ? parseFloat(salary) : undefined,
          status,
          profilePhoto,
          departmentId,
        },
        include: {
          department: true,
          user: {
            select: { email: true, role: true },
          },
        },
      });

      return emp;
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'EMPLOYEE_UPDATE',
        details: `Updated employee: ${updatedEmployee.name} (${updatedEmployee.employeeId})`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json(updatedEmployee);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Failed to update employee' });
  }
});

// DELETE employee (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Deleting the user will cascade delete the employee due to onDelete: Cascade
    await prisma.user.delete({
      where: { id: employee.userId },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'EMPLOYEE_DELETE',
        details: `Deleted employee: ${employee.name} (${employee.employeeId})`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json({ message: 'Employee and associated user deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete employee', error: error.message });
  }
});

export default router;
