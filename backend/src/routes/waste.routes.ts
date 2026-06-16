import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/waste - Fetch waste logs
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const logs = await prisma.wasteLog.findMany({
      where: { branchId },
      orderBy: { date: 'desc' }
    });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/waste - Create a new waste log entry
router.post('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { itemName, quantity, unit, cost, reason, date } = req.body;

  try {
    const log = await prisma.wasteLog.create({
      data: {
        branchId,
        itemName,
        quantity: parseFloat(quantity),
        unit,
        cost: parseFloat(cost),
        reason, // SPOILED, BURNT, EXPIRED, etc.
        date: date ? new Date(date) : new Date(),
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        branchId,
        userId: req.user!.id,
        action: 'LOG_WASTE',
        details: `Logged wastage of ${quantity} ${unit} of ${itemName} (Reason: ${reason}, Cost: ₹${cost})`
      }
    });

    res.json(log);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// GET /api/v1/waste/summary - Summary of financial losses
router.get('/summary', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const totalWaste = await prisma.wasteLog.aggregate({
      where: { branchId },
      _sum: { cost: true, quantity: true }
    });

    const byReason = await prisma.wasteLog.groupBy({
      by: ['reason'],
      where: { branchId },
      _sum: { cost: true }
    });

    res.json({
      totalCost: totalWaste._sum.cost || 0,
      totalQuantity: totalWaste._sum.quantity || 0,
      breakdown: byReason.map(r => ({
        reason: r.reason,
        cost: r._sum.cost || 0
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
