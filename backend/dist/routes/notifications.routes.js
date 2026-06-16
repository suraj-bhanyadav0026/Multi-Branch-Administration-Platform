"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/notifications - Get unread alerts
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const alerts = await db_service_1.prisma.notification.findMany({
            where: { branchId, isRead: false },
            orderBy: { createdAt: 'desc' }
        });
        res.json(alerts);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/notifications/read/:id - Mark an alert as read
router.post('/read/:id', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const id = req.params.id;
    try {
        const alert = await db_service_1.prisma.notification.update({
            where: { id },
            data: { isRead: true }
        });
        res.json(alert);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
exports.default = router;
