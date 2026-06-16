"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/waste - Fetch waste logs
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const logs = await db_service_1.prisma.wasteLog.findMany({
            where: { branchId },
            orderBy: { date: 'desc' }
        });
        res.json(logs);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/waste - Create a new waste log entry
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { itemName, quantity, unit, cost, reason, date } = req.body;
    try {
        const log = await db_service_1.prisma.wasteLog.create({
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
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId,
                userId: req.user.id,
                action: 'LOG_WASTE',
                details: `Logged wastage of ${quantity} ${unit} of ${itemName} (Reason: ${reason}, Cost: ₹${cost})`
            }
        });
        res.json(log);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// GET /api/v1/waste/summary - Summary of financial losses
router.get('/summary', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const totalWaste = await db_service_1.prisma.wasteLog.aggregate({
            where: { branchId },
            _sum: { cost: true, quantity: true }
        });
        const byReason = await db_service_1.prisma.wasteLog.groupBy({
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
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
