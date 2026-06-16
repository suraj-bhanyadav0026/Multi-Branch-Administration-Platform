import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, authorizeRoles, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/branches - List all branches (Owner only)
router.get('/', authenticateJWT, authorizeRoles('OWNER'), (async (req: AuthenticatedRequest, res) => {
  try {
    const branches = await prisma.branch.findMany({
      include: {
        _count: {
          select: { users: true, products: true, employees: true }
        }
      }
    });
    res.json(branches);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/branches - Add a new branch (Owner only)
router.post('/', authenticateJWT, authorizeRoles('OWNER'), (async (req: AuthenticatedRequest, res) => {
  const { name, address, phone } = req.body;

  try {
    const existing = await prisma.branch.findUnique({ where: { name } });
    if (existing) {
      res.status(400).json({ error: 'Branch name already exists' });
      return;
    }

    const branch = await prisma.branch.create({
      data: { name, address, phone }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        branchId: req.user!.branchId,
        userId: req.user!.id,
        action: 'CREATE_BRANCH',
        details: `Created new branch: ${name}`
      }
    });

    res.json(branch);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// GET /api/v1/branches/consolidated - Consolidated financials (Owner only)
router.get('/consolidated', authenticateJWT, authorizeRoles('OWNER'), (async (req: AuthenticatedRequest, res) => {
  try {
    const branches = await prisma.branch.findMany();
    const reports = [];

    for (const b of branches) {
      const sales = await prisma.salesOrder.aggregate({
        where: { branchId: b.id },
        _sum: { netAmount: true }
      });

      const expenses = await prisma.expense.aggregate({
        where: { branchId: b.id },
        _sum: { amount: true }
      });

      const revenue = sales._sum.netAmount || 0;
      const cost = expenses._sum.amount || 0;
      const profit = revenue - cost;

      reports.push({
        id: b.id,
        name: b.name,
        revenue,
        expenses: cost,
        profit
      });
    }

    const totalRevenue = reports.reduce((sum, r) => sum + r.revenue, 0);
    const totalExpenses = reports.reduce((sum, r) => sum + r.expenses, 0);
    const totalProfit = totalRevenue - totalExpenses;

    res.json({
      branches: reports,
      consolidated: {
        revenue: totalRevenue,
        expenses: totalExpenses,
        profit: totalProfit
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
