import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/expenses - Fetch expenses list
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const expenses = await prisma.expense.findMany({
      where: { branchId },
      include: { vendor: true },
      orderBy: { date: 'desc' }
    });
    res.json(expenses);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/expenses - Record a new expense
router.post('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { category, amount, date, vendorId, notes, billUrl } = req.body;

  try {
    const expense = await prisma.expense.create({
      data: {
        branchId,
        category,
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        vendorId: vendorId || null,
        notes,
        billUrl
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        branchId,
        userId: req.user!.id,
        action: 'LOG_EXPENSE',
        details: `Logged expense ₹${amount} under category ${category}`
      }
    });

    res.json(expense);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
