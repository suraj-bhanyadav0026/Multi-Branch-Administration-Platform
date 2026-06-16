"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/dashboard/metrics
router.get('/metrics', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    try {
        // Today's Sales
        const salesToday = await db_service_1.prisma.salesOrder.aggregate({
            where: { branchId, createdAt: { gte: startOfDay, lte: endOfDay } },
            _sum: { netAmount: true },
            _count: { id: true },
        });
        // Today's Expenses
        const expensesToday = await db_service_1.prisma.expense.aggregate({
            where: { branchId, date: { gte: startOfDay, lte: endOfDay } },
            _sum: { amount: true },
        });
        // Monthly Sales
        const salesMonthly = await db_service_1.prisma.salesOrder.aggregate({
            where: { branchId, createdAt: { gte: startOfMonth } },
            _sum: { netAmount: true },
        });
        // Monthly Expenses
        const expensesMonthly = await db_service_1.prisma.expense.aggregate({
            where: { branchId, date: { gte: startOfMonth } },
            _sum: { amount: true },
        });
        // Employee costs (Monthly salaries paid)
        const employeeCostMonthly = await db_service_1.prisma.salaryPayment.aggregate({
            where: { employee: { branchId }, date: { gte: startOfMonth } },
            _sum: { amount: true, bonus: true },
        });
        // Inventory purchase cost (Monthly stock in transactions)
        const inventoryCostMonthly = await db_service_1.prisma.inventoryTransaction.aggregate({
            where: { inventory: { branchId }, type: 'STOCK_IN', date: { gte: startOfMonth } },
            _sum: { totalCost: true },
        });
        // Low stock items count
        const lowStockItems = await db_service_1.prisma.inventory.count({
            where: {
                branchId,
                currentStock: { lte: 10 } // SQLite fallback fallback value or check direct
            },
        });
        // Top selling products (by volume in last 30 days)
        const topSales = await db_service_1.prisma.salesOrderItem.groupBy({
            by: ['productId'],
            where: { order: { branchId } },
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: 5,
        });
        // Fetch product details for top sales
        const topProducts = await Promise.all(topSales.map(async (item) => {
            const product = await db_service_1.prisma.product.findUnique({ where: { id: item.productId } });
            return {
                name: product?.name || 'Unknown',
                quantity: item._sum.quantity || 0,
            };
        }));
        // Calculate profitability ranking
        const products = await db_service_1.prisma.product.findMany({
            where: { branchId },
            include: {
                recipe: {
                    include: {
                        ingredients: {
                            include: { inventory: true }
                        }
                    }
                }
            }
        });
        const productProfitability = products.map(p => {
            let ingredientCost = 0;
            if (p.recipe) {
                for (const ing of p.recipe.ingredients) {
                    ingredientCost += ing.quantity * ing.inventory.unitCost;
                }
            }
            const laborCost = p.recipe?.laborCost || 0;
            const utilityCost = p.recipe?.utilityCost || 0;
            const packagingCost = p.recipe?.packagingCost || 0;
            const productionCost = ingredientCost + laborCost + utilityCost + packagingCost;
            const profit = p.sellingPrice - productionCost;
            const marginPercent = p.sellingPrice > 0 ? (profit / p.sellingPrice) * 100 : 0;
            return {
                name: p.name,
                sellingPrice: p.sellingPrice,
                productionCost,
                profit,
                marginPercent
            };
        }).sort((a, b) => b.marginPercent - a.marginPercent);
        // Upcoming salaries list: employees who haven't been paid this month
        const currentMonthStr = `${startOfMonth.getFullYear()}-${String(startOfMonth.getMonth() + 1).padStart(2, '0')}`;
        const allEmployees = await db_service_1.prisma.employee.findMany({ where: { branchId } });
        const paidSalaries = await db_service_1.prisma.salaryPayment.findMany({
            where: { employee: { branchId }, paymentMonth: currentMonthStr }
        });
        const paidEmployeeIds = paidSalaries.map(s => s.employeeId);
        const unpaidEmployees = allEmployees.filter(emp => !paidEmployeeIds.includes(emp.id)).map(emp => ({
            name: emp.name,
            role: emp.role,
            salary: emp.salary
        }));
        // Today's metrics summary
        const todaySales = salesToday._sum.netAmount || 0;
        const todayExpenses = expensesToday._sum.amount || 0;
        const todayProfit = todaySales - todayExpenses;
        const todayOrdersCount = salesToday._count.id || 0;
        // Monthly metrics summary
        const mSales = salesMonthly._sum.netAmount || 0;
        const mExpenses = expensesMonthly._sum.amount || 0;
        const mProfit = mSales - mExpenses;
        const mEmpCost = (employeeCostMonthly._sum.amount || 0) + (employeeCostMonthly._sum.bonus || 0);
        const mInvCost = inventoryCostMonthly._sum.totalCost || 0;
        res.json({
            today: {
                sales: todaySales,
                expenses: todayExpenses,
                profit: todayProfit,
                orders: todayOrdersCount,
            },
            monthly: {
                sales: mSales,
                expenses: mExpenses,
                profit: mProfit,
                employeeCost: mEmpCost,
                inventoryCost: mInvCost,
            },
            insights: {
                topProducts,
                productProfitability: productProfitability.slice(0, 5),
                leastProfitable: [...productProfitability].reverse().slice(0, 5),
                lowStockAlerts: lowStockItems,
                unpaidEmployees,
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// GET /api/v1/dashboard/charts
router.get('/charts', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    try {
        // Fetch all sales orders in last 30 days
        const sales = await db_service_1.prisma.salesOrder.findMany({
            where: { branchId, createdAt: { gte: thirtyDaysAgo } },
            select: { netAmount: true, createdAt: true },
        });
        // Fetch all expenses in last 30 days
        const expenses = await db_service_1.prisma.expense.findMany({
            where: { branchId, date: { gte: thirtyDaysAgo } },
            select: { amount: true, date: true },
        });
        // Aggregate by date (YYYY-MM-DD)
        const aggregated = {};
        // Initialize 30 days list
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            // Format to a more friendly "DD MMM"
            const dateLabel = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
            aggregated[key] = { date: dateLabel, sales: 0, expenses: 0 };
        }
        sales.forEach(s => {
            const key = s.createdAt.toISOString().split('T')[0];
            if (aggregated[key]) {
                aggregated[key].sales += s.netAmount;
            }
        });
        expenses.forEach(e => {
            const key = e.date.toISOString().split('T')[0];
            if (aggregated[key]) {
                aggregated[key].expenses += e.amount;
            }
        });
        res.json(Object.values(aggregated));
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
