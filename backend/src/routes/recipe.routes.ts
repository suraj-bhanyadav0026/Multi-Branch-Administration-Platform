import { Router, Response, RequestHandler } from 'express';
import { prisma } from '../services/db.service';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// GET /api/v1/recipes - Get all products with recipes
router.get('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const products = await prisma.product.findMany({
      where: { branchId },
      include: {
        category: true,
        recipe: {
          include: {
            ingredients: {
              include: { inventory: true }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/recipes/product - Register new product
router.post('/product', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { name, sellingPrice, categoryName } = req.body;

  try {
    let category = await prisma.category.findUnique({ where: { name: categoryName } });
    if (!category) {
      category = await prisma.category.create({ data: { name: categoryName } });
    }

    const product = await prisma.product.create({
      data: {
        name,
        sellingPrice: parseFloat(sellingPrice),
        categoryId: category.id,
        branchId
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        branchId,
        userId: req.user!.id,
        action: 'CREATE_PRODUCT',
        details: `Registered new product: ${name} (₹${sellingPrice})`
      }
    });

    res.json(product);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/recipes - Create or update recipe for a product
router.post('/', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  const { productId, laborCost = 0, utilityCost = 0, packagingCost = 0, instructions, ingredients } = req.body;

  if (!productId) {
    res.status(400).json({ error: 'Product ID is required' });
    return;
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Confirm product ownership
      const product = await tx.product.findFirst({
        where: { id: productId, branchId }
      });
      if (!product) {
        throw new Error('Product not found in this branch');
      }

      // Find or create recipe
      let recipe = await tx.recipe.findUnique({
        where: { productId }
      });

      if (!recipe) {
        recipe = await tx.recipe.create({
          data: {
            productId,
            laborCost: parseFloat(laborCost),
            utilityCost: parseFloat(utilityCost),
            packagingCost: parseFloat(packagingCost),
            instructions,
          }
        });
      } else {
        recipe = await tx.recipe.update({
          where: { productId },
          data: {
            laborCost: parseFloat(laborCost),
            utilityCost: parseFloat(utilityCost),
            packagingCost: parseFloat(packagingCost),
            instructions,
          }
        });
      }

      // Delete existing ingredients for this recipe
      await tx.recipeIngredient.deleteMany({
        where: { recipeId: recipe.id }
      });

      // Insert new ingredients
      if (ingredients && ingredients.length > 0) {
        await tx.recipeIngredient.createMany({
          data: ingredients.map((ing: { inventoryId: string; quantity: number }) => ({
            recipeId: recipe.id,
            inventoryId: ing.inventoryId,
            quantity: parseFloat(ing.quantity.toString())
          }))
        });
      }

      // Log action
      await tx.activityLog.create({
        data: {
          branchId,
          userId: req.user!.id,
          action: 'UPDATE_RECIPE',
          details: `Updated recipe for product ${product.name}`
        }
      });

      return tx.recipe.findUnique({
        where: { productId },
        include: {
          ingredients: {
            include: { inventory: true }
          }
        }
      });
    });

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}) as RequestHandler);

// GET /api/v1/recipes/profitability - Profitability Engine
router.get('/profitability', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  const branchId = req.user!.branchId;
  try {
    const products = await prisma.product.findMany({
      where: { branchId },
      include: {
        category: true,
        recipe: {
          include: {
            ingredients: {
              include: { inventory: true }
            }
          }
        }
      }
    });

    const report = products.map(p => {
      let ingredientCost = 0;
      const recipeIngredients: any[] = [];

      if (p.recipe) {
        p.recipe.ingredients.forEach(ing => {
          const cost = ing.quantity * ing.inventory.unitCost;
          ingredientCost += cost;
          recipeIngredients.push({
            name: ing.inventory.name,
            quantity: ing.quantity,
            unit: ing.inventory.unit,
            unitCost: ing.inventory.unitCost,
            totalCost: cost
          });
        });
      }

      const laborCost = p.recipe?.laborCost || 0;
      const utilityCost = p.recipe?.utilityCost || 0;
      const packagingCost = p.recipe?.packagingCost || 0;
      const productionCost = ingredientCost + laborCost + utilityCost + packagingCost;
      const profit = p.sellingPrice - productionCost;
      const marginPercent = p.sellingPrice > 0 ? (profit / p.sellingPrice) * 100 : 0;

      return {
        id: p.id,
        name: p.name,
        category: p.category.name,
        sellingPrice: p.sellingPrice,
        productionCost,
        ingredientCost,
        laborCost,
        utilityCost,
        packagingCost,
        profit,
        marginPercent,
        recipe: recipeIngredients
      };
    });

    // Sort by profit margin descending
    report.sort((a, b) => b.marginPercent - a.marginPercent);

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
