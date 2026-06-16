import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/notifications - Get unread alerts
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const alerts = await prisma.notification.findMany({
      where: { branchId, isRead: false },
      orderBy: { createdAt: 'desc' }
    });
    res.json(alerts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/notifications/read/:id - Mark an alert as read
router.post('/read/:id', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const id = req.params.id as string;

  try {
    const alert = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });
    res.json(alert);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
