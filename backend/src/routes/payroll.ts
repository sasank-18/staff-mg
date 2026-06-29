import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all payroll records
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { month, year, employeeId } = req.query;

  try {
    const whereClause: any = {};

    if (req.user?.role === 'STAFF') {
      if (!req.user.employeeId) {
        return res.status(400).json({ message: 'Staff user is not associated with an employee record' });
      }
      whereClause.employeeId = req.user.employeeId;
    } else if (employeeId) {
      whereClause.employeeId = employeeId as string;
    }

    if (month) {
      whereClause.month = parseInt(month as string);
    }
    if (year) {
      whereClause.year = parseInt(year as string);
    }

    const payrolls = await prisma.payroll.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            name: true,
            designation: true,
            salary: true,
            department: { select: { name: true } },
          },
        },
        payments: true,
      },
      orderBy: [
        { year: 'desc' },
        { month: 'desc' },
      ],
    });

    return res.json(payrolls);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch payroll records', error: error.message });
  }
});

// POST generate payroll for a month & year (Admin only)
// Computes base salary from Employee table, adds custom bonus & deduction
router.post('/generate', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { month, year } = req.body;

  if (!month || !year) {
    return res.status(400).json({ message: 'Month and year are required' });
  }

  const parsedMonth = parseInt(month);
  const parsedYear = parseInt(year);

  try {
    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { status: 'ACTIVE' },
    });

    let generatedCount = 0;

    for (const emp of employees) {
      // Check if payroll already exists
      const existing = await prisma.payroll.findUnique({
        where: {
          employeeId_month_year: {
            employeeId: emp.id,
            month: parsedMonth,
            year: parsedYear,
          },
        },
      });

      if (!existing) {
        // Calculate payroll values
        const basic = emp.salary;
        const bonus = 0.0; // Default bonus
        const deduction = 0.0; // Default deduction
        const netSalary = basic + bonus - deduction;

        await prisma.payroll.create({
          data: {
            employeeId: emp.id,
            month: parsedMonth,
            year: parsedYear,
            basic,
            bonus,
            deduction,
            netSalary,
            status: 'UNPAID',
          },
        });
        generatedCount++;
      }
    }

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'PAYROLL_GENERATE',
        details: `Generated payroll for ${parsedMonth}/${parsedYear} for ${generatedCount} employees`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.status(201).json({
      message: `Payroll generation completed. Created ${generatedCount} records.`,
      generatedCount,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to generate payroll', error: error.message });
  }
});

// PUT update payroll details (Admin only - to add bonus/deductions)
router.put('/:id', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { bonus, deduction } = req.body;

  try {
    const payroll = await prisma.payroll.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found' });
    }

    if (payroll.status === 'PAID') {
      return res.status(400).json({ message: 'Cannot edit already paid payroll records' });
    }

    const updatedBonus = bonus !== undefined ? parseFloat(bonus) : payroll.bonus;
    const updatedDeduction = deduction !== undefined ? parseFloat(deduction) : payroll.deduction;
    const netSalary = payroll.basic + updatedBonus - updatedDeduction;

    const updatedPayroll = await prisma.payroll.update({
      where: { id },
      data: {
        bonus: updatedBonus,
        deduction: updatedDeduction,
        netSalary,
      },
      include: {
        employee: true,
      },
    });

    return res.json(updatedPayroll);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update payroll', error: error.message });
  }
});

// POST initiate payment simulation (Admin only)
router.post('/pay', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { payrollId } = req.body;

  if (!payrollId) {
    return res.status(400).json({ message: 'Payroll ID is required' });
  }

  try {
    const payroll = await prisma.payroll.findUnique({
      where: { id: payrollId },
      include: { employee: true },
    });

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found' });
    }

    if (payroll.status === 'PAID') {
      return res.status(400).json({ message: 'Payroll is already paid' });
    }

    // Return fake order initialization details (simulating standard Razorpay API response)
    const fakeOrder = {
      id: `order_fake_${Math.random().toString(36).substring(2, 11)}`,
      entity: 'order',
      amount: payroll.netSalary * 100, // Razorpay works in paise
      currency: 'INR',
      receipt: `receipt_${payroll.id.substring(0, 8)}`,
      status: 'created',
      attempts: 0,
      notes: {
        employeeName: payroll.employee.name,
        month: payroll.month,
        year: payroll.year,
      },
      created_at: Math.floor(Date.now() / 1000),
    };

    return res.json(fakeOrder);
  } catch (error: any) {
    return res.status(500).json({ message: 'Payment initiation failed', error: error.message });
  }
});

// POST finalize/callback payment simulation (Admin only)
router.post('/pay/callback', authenticate, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { payrollId, transactionId } = req.body;

  if (!payrollId || !transactionId) {
    return res.status(400).json({ message: 'Payroll ID and Transaction ID are required' });
  }

  try {
    const payroll = await prisma.payroll.findUnique({
      where: { id: payrollId },
      include: { employee: true },
    });

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found' });
    }

    if (payroll.status === 'PAID') {
      return res.status(400).json({ message: 'Payroll is already paid' });
    }

    // Update payroll status and create Payment record
    const result = await prisma.$transaction(async (tx) => {
      const updatedPayroll = await tx.payroll.update({
        where: { id: payrollId },
        data: { status: 'PAID' },
      });

      const payment = await tx.payment.create({
        data: {
          payrollId,
          amount: payroll.netSalary,
          transactionId,
          status: 'SUCCESS',
        },
      });

      return { updatedPayroll, payment };
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        action: 'PAYMENT_SUCCESS',
        details: `Processed salary payment of INR ${payroll.netSalary} for ${payroll.employee.name} (${payroll.month}/${payroll.year})`,
        userId: req.user?.id,
        userName: req.user?.email,
      },
    });

    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ message: 'Payment completion failed', error: error.message });
  }
});

export default router;
