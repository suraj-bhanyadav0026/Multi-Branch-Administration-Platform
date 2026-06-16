"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/expenses - Fetch expenses list
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const expenses = await db_service_1.prisma.expense.findMany({
            where: { branchId },
            include: { vendor: true },
            orderBy: { date: 'desc' }
        });
        res.json(expenses);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/expenses - Record a new expense
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { category, amount, date, vendorId, notes, billUrl } = req.body;
    try {
        const expense = await db_service_1.prisma.expense.create({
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
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId,
                userId: req.user.id,
                action: 'LOG_EXPENSE',
                details: `Logged expense ₹${amount} under category ${category}`
            }
        });
        res.json(expense);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
exports.default = router;
