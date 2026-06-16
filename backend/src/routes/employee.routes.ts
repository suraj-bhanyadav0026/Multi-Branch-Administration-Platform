import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/employees - List all staff
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const employees = await prisma.employee.findMany({
      where: { branchId },
      include: {
        attendance: {
          take: 7, // Last 7 records
          orderBy: { date: 'desc' }
        },
        salaries: {
          take: 5,
          orderBy: { date: 'desc' }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(employees);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/employees - Add new employee
router.post('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { name, role, phone, salary } = req.body;

  try {
    const emp = await prisma.employee.create({
      data: {
        name,
        role,
        phone,
        salary: parseFloat(salary),
        branchId
      }
    });
    res.json(emp);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/employees/attendance - Log daily attendance
router.post('/attendance', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const { employeeId, date, status, checkIn, checkOut } = req.body;

  try {
    const attDate = date ? new Date(date) : new Date();
    attDate.setHours(0,0,0,0);

    // Upsert attendance for employee on date
    const existing = await prisma.attendance.findFirst({
      where: {
        employeeId,
        date: {
          gte: attDate,
          lte: new Date(attDate.getTime() + 24 * 60 * 60 * 1000 - 1)
        }
      }
    });

    let record;
    if (existing) {
      record = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status, checkIn, checkOut }
      });
    } else {
      record = await prisma.attendance.create({
        data: { employeeId, date: attDate, status, checkIn, checkOut }
      });
    }

    res.json(record);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/employees/salary - Disburse salary
router.post('/salary', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { employeeId, amount, bonus = 0, advancePaid = 0, paymentMonth } = req.body;

  try {
    const payment = await prisma.$transaction(async (tx) => {
      // Create salary record
      const sal = await tx.salaryPayment.create({
        data: {
          employeeId,
          amount: parseFloat(amount),
          bonus: parseFloat(bonus),
          advancePaid: parseFloat(advancePaid),
          paymentMonth,
        }
      });

      // Log salary payment as a staff expense automatically
      const employee = await tx.employee.findUnique({ where: { id: employeeId } });
      await tx.expense.create({
        data: {
          branchId,
          category: 'STAFF',
          amount: parseFloat(amount) + parseFloat(bonus),
          notes: `Salary payout to ${employee?.name} for month ${paymentMonth}`,
        }
      });

      return sal;
    });

    res.json(payment);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
