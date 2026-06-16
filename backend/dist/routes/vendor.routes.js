"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/vendors - Get all suppliers
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const vendors = await db_service_1.prisma.vendor.findMany({
            where: { branchId },
            include: {
                payments: true,
                expenses: true
            },
            orderBy: { name: 'asc' }
        });
        res.json(vendors);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/vendors - Create a supplier
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { name, phone, productsSupply } = req.body;
    try {
        const vendor = await db_service_1.prisma.vendor.create({
            data: {
                name,
                phone,
                productsSupply,
                branchId
            }
        });
        res.json(vendor);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// POST /api/v1/vendors/payment - Pay supplier dues
router.post('/payment', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { vendorId, amount, paymentMethod, notes } = req.body;
    const amt = parseFloat(amount);
    try {
        const result = await db_service_1.prisma.$transaction(async (tx) => {
            const vendor = await tx.vendor.findFirst({
                where: { id: vendorId, branchId }
            });
            if (!vendor) {
                throw new Error('Vendor not found');
            }
            // Record payment
            const payment = await tx.vendorPayment.create({
                data: {
                    vendorId,
                    amount: amt,
                    paymentMethod,
                    notes
                }
            });
            // Decrement outstanding balance
            const newBalance = Math.max(0, vendor.outstandingBalance - amt);
            await tx.vendor.update({
                where: { id: vendorId },
                data: { outstandingBalance: newBalance }
            });
            // Record as expense automatically (Category: Other or raw materials supply payments)
            await tx.expense.create({
                data: {
                    branchId,
                    category: 'RAW_MATERIALS',
                    amount: amt,
                    vendorId,
                    notes: `Repayment of dues to vendor ${vendor.name}. Details: ${notes || 'None'}`,
                }
            });
            // Log activity
            await tx.activityLog.create({
                data: {
                    branchId,
                    userId: req.user.id,
                    action: 'VENDOR_PAYMENT',
                    details: `Logged payment of ₹${amt} to vendor ${vendor.name} via ${paymentMethod}`
                }
            });
            return { payment, newBalance };
        });
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
exports.default = router;
