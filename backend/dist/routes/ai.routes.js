"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/ai/forecast - Demand Forecasting
router.get('/forecast', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const now = new Date();
    try {
        const products = await db_service_1.prisma.product.findMany({ where: { branchId } });
        const forecasts = [];
        for (const prod of products) {
            // Fetch sales order items for this product over last 30 days
            const salesItems = await db_service_1.prisma.salesOrderItem.findMany({
                where: {
                    productId: prod.id,
                    order: { branchId }
                },
                include: { order: true }
            });
            // Group historical sales by day of week (0-6)
            const weekdaySales = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
            salesItems.forEach(item => {
                const day = item.order.createdAt.getDay();
                weekdaySales[day].push(item.quantity);
            });
            // Calculate averages per day
            const averages = {};
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            dayNames.forEach((name, index) => {
                const quantities = weekdaySales[index];
                const avg = quantities.length > 0
                    ? quantities.reduce((s, q) => s + q, 0) / quantities.length
                    : 5; // Default fallback to 5 units
                averages[name] = Math.round(avg * 1.1); // Add a 10% safety margin for forecasting
            });
            forecasts.push({
                productId: prod.id,
                name: prod.name,
                sellingPrice: prod.sellingPrice,
                weeklyForecast: averages
            });
        }
        res.json(forecasts);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// GET /api/v1/ai/recommendations - Smart Purchase Recommendations
router.get('/recommendations', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        // 1. Fetch current stock levels
        const inventory = await db_service_1.prisma.inventory.findMany({ where: { branchId } });
        // 2. Fetch pending production plans for the next 3 days
        const threeDaysLater = new Date();
        threeDaysLater.setDate(threeDaysLater.getDate() + 3);
        const pendingPlans = await db_service_1.prisma.productionPlan.findMany({
            where: {
                branchId,
                status: 'PENDING',
                planDate: { lte: threeDaysLater }
            },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                recipe: {
                                    include: {
                                        ingredients: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        // 3. Compile plan requirements
        const planRequirements = {};
        pendingPlans.forEach(plan => {
            plan.items.forEach(item => {
                if (item.product.recipe) {
                    item.product.recipe.ingredients.forEach(ing => {
                        const needed = item.quantityTarget * ing.quantity;
                        planRequirements[ing.inventoryId] = (planRequirements[ing.inventoryId] || 0) + needed;
                    });
                }
            });
        });
        // 4. Generate recommendations
        const recommendations = inventory.map(item => {
            const pendingNeed = planRequirements[item.id] || 0;
            const totalDeficit = Math.max(0, (item.minStockLevel * 1.5) - item.currentStock + pendingNeed);
            const estimatedCost = totalDeficit * item.unitCost;
            let priority = 'LOW';
            if (item.currentStock <= item.minStockLevel) {
                priority = 'HIGH';
            }
            else if (totalDeficit > 0) {
                priority = 'MEDIUM';
            }
            return {
                inventoryId: item.id,
                name: item.name,
                unit: item.unit,
                currentStock: item.currentStock,
                minStockLevel: item.minStockLevel,
                pendingPlanNeeds: pendingNeed,
                suggestedPurchase: Math.ceil(totalDeficit),
                estimatedCost,
                priority
            };
        }).filter(r => r.suggestedPurchase > 0); // Only return items that need purchasing
        res.json(recommendations);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// GET /api/v1/ai/health - Business Health & Alerts Analysis
router.get('/health', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const alerts = [];
        let healthScore = 85; // Out of 100
        // 1. Check sales growth (Current 7 days vs previous 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
        const salesThisWeek = await db_service_1.prisma.salesOrder.aggregate({
            where: { branchId, createdAt: { gte: sevenDaysAgo } },
            _sum: { netAmount: true }
        });
        const salesLastWeek = await db_service_1.prisma.salesOrder.aggregate({
            where: { branchId, createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo } },
            _sum: { netAmount: true }
        });
        const valThisWeek = salesThisWeek._sum.netAmount || 0;
        const valLastWeek = salesLastWeek._sum.netAmount || 0;
        if (valLastWeek > 0) {
            const decline = ((valLastWeek - valThisWeek) / valLastWeek) * 100;
            if (decline > 10) {
                alerts.push(`Falling Sales: Weekly revenue declined by ${decline.toFixed(1)}% compared to last week.`);
                healthScore -= 15;
            }
        }
        // 2. Check Low Stock Items
        const lowStockCount = await db_service_1.prisma.inventory.count({
            where: {
                branchId,
                currentStock: { lte: db_service_1.prisma.inventory.fields.minStockLevel }
            }
        });
        if (lowStockCount > 0) {
            alerts.push(`Inventory Risks: ${lowStockCount} raw ingredient(s) are below safety stock thresholds.`);
            healthScore -= Math.min(15, lowStockCount * 3);
        }
        // 3. Spoilage/Wastage Analysis
        const totalWastage = await db_service_1.prisma.wasteLog.aggregate({
            where: { branchId, date: { gte: sevenDaysAgo } },
            _sum: { cost: true }
        });
        const wasteVal = totalWastage._sum.cost || 0;
        if (valThisWeek > 0 && (wasteVal / valThisWeek) > 0.04) {
            const wasteRatio = (wasteVal / valThisWeek) * 100;
            alerts.push(`Excessive Spoilage: Weekly wastage losses represent ${wasteRatio.toFixed(1)}% of weekly sales revenue.`);
            healthScore -= 10;
        }
        // 4. Ingredient Price Inflation Alerts
        // Check if any recent transaction cost is > 15% of the average unitCost in inventory
        const recentTransactions = await db_service_1.prisma.inventoryTransaction.findMany({
            where: {
                inventory: { branchId },
                type: 'STOCK_IN',
                date: { gte: sevenDaysAgo }
            },
            include: { inventory: true }
        });
        recentTransactions.forEach(t => {
            if (t.inventory.unitCost > 0) {
                const priceIncrease = ((t.unitCost - t.inventory.unitCost) / t.inventory.unitCost) * 100;
                if (priceIncrease > 15) {
                    alerts.push(`Ingredient Cost Spike: Purchase price for ${t.inventory.name} increased by ${priceIncrease.toFixed(0)}% this week.`);
                    healthScore -= 5;
                }
            }
        });
        // 5. Expiry Check
        const soonToExpire = await db_service_1.prisma.inventory.findMany({
            where: {
                branchId,
                expiryDate: {
                    gte: new Date(),
                    lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // Next 3 days
                }
            }
        });
        soonToExpire.forEach(item => {
            alerts.push(`Expiry Alert: ${item.name} (${item.currentStock.toFixed(1)} ${item.unit}) will expire soon on ${item.expiryDate?.toLocaleDateString()}.`);
            healthScore -= 3;
        });
        res.json({
            healthScore: Math.max(10, healthScore),
            status: healthScore >= 80 ? 'EXCELLENT' : (healthScore >= 60 ? 'STABLE' : 'CRITICAL'),
            alerts
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
