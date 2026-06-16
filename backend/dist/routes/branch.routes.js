"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/branches - List all branches (Owner only)
router.get('/', auth_middleware_1.authenticateJWT, (0, auth_middleware_1.authorizeRoles)('OWNER'), (async (req, res) => {
    try {
        const branches = await db_service_1.prisma.branch.findMany({
            include: {
                _count: {
                    select: { users: true, products: true, employees: true }
                }
            }
        });
        res.json(branches);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/branches - Add a new branch (Owner only)
router.post('/', auth_middleware_1.authenticateJWT, (0, auth_middleware_1.authorizeRoles)('OWNER'), (async (req, res) => {
    const { name, address, phone } = req.body;
    try {
        const existing = await db_service_1.prisma.branch.findUnique({ where: { name } });
        if (existing) {
            res.status(400).json({ error: 'Branch name already exists' });
            return;
        }
        const branch = await db_service_1.prisma.branch.create({
            data: { name, address, phone }
        });
        // Log Activity
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId: req.user.branchId,
                userId: req.user.id,
                action: 'CREATE_BRANCH',
                details: `Created new branch: ${name}`
            }
        });
        res.json(branch);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// GET /api/v1/branches/consolidated - Consolidated financials (Owner only)
router.get('/consolidated', auth_middleware_1.authenticateJWT, (0, auth_middleware_1.authorizeRoles)('OWNER'), (async (req, res) => {
    try {
        const branches = await db_service_1.prisma.branch.findMany();
        const reports = [];
        for (const b of branches) {
            const sales = await db_service_1.prisma.salesOrder.aggregate({
                where: { branchId: b.id },
                _sum: { netAmount: true }
            });
            const expenses = await db_service_1.prisma.expense.aggregate({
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
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
