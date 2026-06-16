import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/production - List production plans
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const plans = await prisma.productionPlan.findMany({
      where: { branchId },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { planDate: 'desc' }
    });
    res.json(plans);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/production - Create production plan
router.post('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { planDate, items } = req.body; // items: Array of { productId, quantityTarget }

  if (!items || items.length === 0) {
    res.status(400).json({ error: 'No products specified in plan' });
    return;
  }

  try {
    const plan = await prisma.$transaction(async (tx) => {
      const p = await tx.productionPlan.create({
        data: {
          branchId,
          planDate: new Date(planDate),
          status: 'PENDING',
        }
      });

      await tx.productionPlanItem.createMany({
        data: items.map((item: any) => ({
          productionPlanId: p.id,
          productId: item.productId,
          quantityTarget: parseFloat(item.quantityTarget),
          quantityActual: 0,
        }))
      });

      // Audit Log
      await tx.activityLog.create({
        data: {
          branchId,
          userId: req.user!.id,
          action: 'CREATE_PRODUCTION_PLAN',
          details: `Created production plan for ${new Date(planDate).toLocaleDateString()}`
        }
      });

      return p;
    });

    res.json(plan);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/production/complete/:id - Complete production plan with actual output
router.post('/complete/:id', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const planId = req.params.id as string;
  const { items } = req.body; // Array of { itemId, quantityActual }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const plan = await tx.productionPlan.findFirst({
        where: { id: planId, branchId }
      });

      if (!plan) {
        throw new Error('Production plan not found');
      }

      for (const item of items) {
        const planItem = await tx.productionPlanItem.findUnique({
          where: { id: item.itemId },
          include: { product: true }
        });

        if (!planItem) continue;

        // Update actual production quantity
        await tx.productionPlanItem.update({
          where: { id: item.itemId },
          data: { quantityActual: parseFloat(item.quantityActual) }
        });

        // Deduct materials from inventory if not already deducted during sales (since this is production phase)
        // Wait, for this demo we log the difference as waste or adjust stocks
        const difference = planItem.quantityTarget - parseFloat(item.quantityActual);
        if (difference > 0) {
          // Log waste of finished products
          await tx.wasteLog.create({
            data: {
              branchId,
              itemName: planItem.product.name,
              quantity: difference,
              unit: 'Pcs',
              cost: difference * (planItem.product.sellingPrice * 0.4), // Estimate production cost as 40% of selling price
              reason: 'UNREALIZED_PRODUCTION_LOSS',
            }
          });
        }
      }

      const updatedPlan = await tx.productionPlan.update({
        where: { id: planId },
        data: { status: 'COMPLETED' }
      });

      return updatedPlan;
    });

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/production/estimate - Estimate ingredients needed for a list of products
router.post('/estimate', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { items } = req.body; // Array of { productId, quantityTarget }

  if (!items || items.length === 0) {
    res.json([]);
    return;
  }

  try {
    // Ingredient compilation map
    const requiredIngredients: Record<string, {
      inventoryId: string;
      name: string;
      unit: string;
      requiredQuantity: number;
      currentStock: number;
      minStockLevel: number;
      unitCost: number;
    }> = {};

    for (const item of items) {
      const recipe = await prisma.recipe.findUnique({
        where: { productId: item.productId },
        include: {
          ingredients: {
            include: { inventory: true }
          }
        }
      });

      if (recipe) {
        for (const ingredient of recipe.ingredients) {
          const inv = ingredient.inventory;
          const neededQty = parseFloat(item.quantityTarget) * ingredient.quantity;

          if (requiredIngredients[inv.id]) {
            requiredIngredients[inv.id].requiredQuantity += neededQty;
          } else {
            requiredIngredients[inv.id] = {
              inventoryId: inv.id,
              name: inv.name,
              unit: inv.unit,
              requiredQuantity: neededQty,
              currentStock: inv.currentStock,
              minStockLevel: inv.minStockLevel,
              unitCost: inv.unitCost
            };
          }
        }
      }
    }

    const report = Object.values(requiredIngredients).map(ing => {
      const deficit = Math.max(0, ing.requiredQuantity - ing.currentStock);
      const estimatedCost = deficit * ing.unitCost;
      return {
        ...ing,
        deficit,
        estimatedCost
      };
    });

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
