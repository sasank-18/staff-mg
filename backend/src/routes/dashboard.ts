import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET dashboard statistics
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // 1. Total Active Staff
    const totalStaff = await prisma.employee.count({
      where: { status: 'ACTIVE' },
    });

    // 2. Attendance Stats for Today
    const presentToday = await prisma.attendance.count({
      where: {
        date: {
          gte: today,
          lt: tomorrow,
        },
        status: 'PRESENT',
      },
    });

    const absentToday = await prisma.attendance.count({
      where: {
        date: {
          gte: today,
          lt: tomorrow,
        },
        status: 'ABSENT',
      },
    });

    const halfDayToday = await prisma.attendance.count({
      where: {
        date: {
          gte: today,
          lt: tomorrow,
        },
        status: 'HALF_DAY',
      },
    });

    // 3. Total Departments
    const totalDepartments = await prisma.department.count();

    // 4. Pending Salary (UNPAID payroll records)
    const unpaidPayrolls = await prisma.payroll.findMany({
      where: { status: 'UNPAID' },
      select: { netSalary: true },
    });
    const pendingSalary = unpaidPayrolls.reduce((sum, item) => sum + item.netSalary, 0);

    // 5. Recent Activities logs
    // If staff, only show relevant logs or general logs, but for simplicity let's show last 10 logs
    const recentActivities = await prisma.activityLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    // 6. Department employee count distribution (for charts)
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: { employees: true },
        },
      },
    });

    const departmentDistribution = departments.map(d => ({
      name: d.name,
      code: d.code,
      count: d._count.employees,
    }));

    return res.json({
      metrics: {
        totalStaff,
        presentToday,
        absentToday,
        halfDayToday,
        departmentsCount: totalDepartments,
        pendingSalary,
      },
      departmentDistribution,
      recentActivities,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch dashboard metrics', error: error.message });
  }
});

export default router;
