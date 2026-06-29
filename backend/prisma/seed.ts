import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // 1. Clean Database
  await prisma.activityLog.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.payroll.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Database cleared.');

  // 2. Create Admin User
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@company.com',
      password: adminPasswordHash,
      role: 'ADMIN',
    },
  });
  console.log('Admin user created (email: admin@company.com, pwd: Admin@123)');

  // 3. Create Departments
  const depts = [
    { name: 'Engineering', code: 'ENG', description: 'Software Development and IT Operations' },
    { name: 'Human Resources', code: 'HR', description: 'Talent acquisition, benefits, and culture' },
    { name: 'Marketing', code: 'MKT', description: 'Brand management and digital marketing' },
    { name: 'Finance', code: 'FIN', description: 'Accounting, payroll, and financial tracking' },
  ];

  const createdDepts = [];
  for (const d of depts) {
    const dept = await prisma.department.create({ data: d });
    createdDepts.push(dept);
  }
  console.log(`Created ${createdDepts.length} departments.`);

  const engDept = createdDepts.find(d => d.code === 'ENG')!;
  const hrDept = createdDepts.find(d => d.code === 'HR')!;
  const mktDept = createdDepts.find(d => d.code === 'MKT')!;

  // 4. Create Employee Users and Employees
  const employeeData = [
    {
      employeeId: 'EMP-001',
      name: 'John Doe',
      email: 'john.doe@company.com',
      password: 'Staff@123',
      phone: '+919876543210',
      designation: 'Senior Software Engineer',
      joinDate: new Date('2023-01-15'),
      salary: 85000,
      departmentId: engDept.id,
      profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
    {
      employeeId: 'EMP-002',
      name: 'Jane Smith',
      email: 'jane.smith@company.com',
      password: 'Staff@123',
      phone: '+919876543211',
      designation: 'HR Manager',
      joinDate: new Date('2022-06-10'),
      salary: 60000,
      departmentId: hrDept.id,
      profilePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    {
      employeeId: 'EMP-003',
      name: 'Alice Johnson',
      email: 'alice.j@company.com',
      password: 'Staff@123',
      phone: '+919876543212',
      designation: 'Marketing Executive',
      joinDate: new Date('2024-02-01'),
      salary: 45000,
      departmentId: mktDept.id,
      profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
  ];

  const createdEmployees = [];
  for (const emp of employeeData) {
    const passwordHash = await bcrypt.hash(emp.password, 10);
    const user = await prisma.user.create({
      data: {
        email: emp.email,
        password: passwordHash,
        role: 'STAFF',
      },
    });

    const employee = await prisma.employee.create({
      data: {
        employeeId: emp.employeeId,
        name: emp.name,
        phone: emp.phone,
        designation: emp.designation,
        joinDate: emp.joinDate,
        salary: emp.salary,
        departmentId: emp.departmentId,
        profilePhoto: emp.profilePhoto,
        userId: user.id,
      },
    });
    createdEmployees.push(employee);
    console.log(`Created staff member: ${emp.name} (email: ${emp.email}, pwd: Staff@123)`);
  }

  // 5. Create Attendance for the past 5 days
  const today = new Date();
  const attendanceStatuses: ('PRESENT' | 'ABSENT' | 'HALF_DAY')[] = ['PRESENT', 'PRESENT', 'PRESENT', 'HALF_DAY', 'PRESENT'];

  for (const emp of createdEmployees) {
    for (let i = 0; i < 5; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      // Random status with bias to PRESENT
      const status = attendanceStatuses[i % attendanceStatuses.length];

      await prisma.attendance.create({
        data: {
          employeeId: emp.id,
          date,
          status,
        },
      });
    }
  }
  console.log('Populated 5 days of attendance history for all staff.');

  // 6. Create Leave Requests
  await prisma.leaveRequest.create({
    data: {
      employeeId: createdEmployees[0].id, // John Doe
      leaveType: 'Sick Leave',
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 9),
      reason: 'Fever and cold',
      status: 'APPROVED',
    },
  });

  await prisma.leaveRequest.create({
    data: {
      employeeId: createdEmployees[1].id, // Jane Smith
      leaveType: 'Casual Leave',
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
      reason: 'Family function',
      status: 'PENDING',
    },
  });

  await prisma.leaveRequest.create({
    data: {
      employeeId: createdEmployees[2].id, // Alice Johnson
      leaveType: 'Annual Leave',
      startDate: new Date(today.getFullYear(), today.getMonth() - 1, 10),
      endDate: new Date(today.getFullYear(), today.getMonth() - 1, 15),
      reason: 'Trip to hometown',
      status: 'REJECTED',
    },
  });
  console.log('Populated sample leave requests (Approved, Pending, Rejected).');

  // 7. Create Tasks
  await prisma.task.create({
    data: {
      employeeId: createdEmployees[0].id, // John Doe
      title: 'Fix Login page styling bugs',
      description: 'Align inputs and add error border states to the login panel.',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
    },
  });

  await prisma.task.create({
    data: {
      employeeId: createdEmployees[0].id, // John Doe
      title: 'Database connection optimization',
      description: 'Analyze query times and introduce indexing on employeeId columns.',
      priority: 'MEDIUM',
      status: 'PENDING',
      dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
    },
  });

  await prisma.task.create({
    data: {
      employeeId: createdEmployees[2].id, // Alice Johnson
      title: 'Design Q3 Launch Materials',
      description: 'Prepare banners, presentations, and product spec graphics.',
      priority: 'LOW',
      status: 'COMPLETED',
      dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
    },
  });
  console.log('Populated sample tasks.');

  // 8. Create Payroll & Payments
  // Previous Month (Paid)
  const prevMonth = today.getMonth() === 0 ? 12 : today.getMonth();
  const prevYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();

  // Current Month (Unpaid)
  const currMonth = today.getMonth() + 1;
  const currYear = today.getFullYear();

  for (const emp of createdEmployees) {
    // 8a. Previous month (Paid)
    const basic = emp.salary;
    const bonus = 5000.0;
    const deduction = 2000.0;
    const netSalary = basic + bonus - deduction;

    const payrollPrev = await prisma.payroll.create({
      data: {
        employeeId: emp.id,
        month: prevMonth,
        year: prevYear,
        basic,
        bonus,
        deduction,
        netSalary,
        status: 'PAID',
      },
    });

    await prisma.payment.create({
      data: {
        payrollId: payrollPrev.id,
        amount: netSalary,
        transactionId: `pay_fake_${Math.random().toString(36).substring(2, 11)}`,
        status: 'SUCCESS',
        paymentDate: new Date(prevYear, prevMonth - 1, 30),
      },
    });

    // 8b. Current month (Unpaid)
    await prisma.payroll.create({
      data: {
        employeeId: emp.id,
        month: currMonth,
        year: currYear,
        basic,
        bonus: 0.0,
        deduction: 0.0,
        netSalary: basic,
        status: 'UNPAID',
      },
    });
  }
  console.log('Populated payroll records (Previous Month Paid, Current Month Unpaid).');

  // 9. Log activity logs
  await prisma.activityLog.create({
    data: {
      action: 'SYSTEM_SEED',
      details: 'System database seeded with default departments, users, attendance, and payroll records.',
      userId: admin.id,
      userName: 'System Administrator',
    },
  });

  console.log('Database seeding successfully finished!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
