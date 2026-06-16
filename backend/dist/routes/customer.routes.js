"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/customers - Get customers with outstanding balances
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const customers = await db_service_1.prisma.customer.findMany({
            where: { branchId },
            include: {
                credits: {
                    include: {
                        salesOrder: true,
                        payments: true
                    }
                }
            },
            orderBy: { name: 'asc' }
        });
        const result = customers.map(cust => {
            const outstanding = cust.credits
                .filter(c => c.status !== 'PAID')
                .reduce((sum, c) => sum + c.amountDue, 0);
            return {
                id: cust.id,
                name: cust.name,
                phone: cust.phone,
                outstandingBalance: outstanding,
                credits: cust.credits
            };
        });
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/customers - Create a new customer (Udhaar account)
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { name, phone } = req.body;
    try {
        // Check if customer already exists by phone
        const existing = await db_service_1.prisma.customer.findFirst({
            where: { branchId, phone }
        });
        if (existing) {
            res.status(400).json({ error: 'Customer with this phone number already exists' });
            return;
        }
        const customer = await db_service_1.prisma.customer.create({
            data: {
                name,
                phone,
                branchId
            }
        });
        // Log activity
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId,
                userId: req.user.id,
                action: 'CREATE_CUSTOMER',
                details: `Created customer credit account for ${name} (${phone})`
            }
        });
        res.json(customer);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// GET /api/v1/customers/transactions - Get all credit payment transactions
router.get('/transactions', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        // Get all credits for this branch's customers with their payments
        const credits = await db_service_1.prisma.customerCredit.findMany({
            where: { branchId },
            include: {
                customer: true,
                payments: {
                    orderBy: { date: 'desc' }
                },
                salesOrder: true
            },
            orderBy: { createdAt: 'desc' }
        });
        // Build a flat transaction log
        const transactions = [];
        credits.forEach(credit => {
            // Log the original credit event
            transactions.push({
                id: `credit-${credit.id}`,
                type: 'CREDIT',
                amount: credit.amountDue,
                customerCredit: { name: credit.customer.name },
                notes: credit.salesOrder
                    ? `Sale order credit`
                    : `Manual credit entry`,
                createdAt: credit.createdAt
            });
            // Log each repayment
            credit.payments.forEach(payment => {
                transactions.push({
                    id: `payment-${payment.id}`,
                    type: 'REPAYMENT',
                    amount: payment.amountPaid,
                    customerCredit: { name: credit.customer.name },
                    notes: `Repayment via ${payment.paymentMethod}`,
                    createdAt: payment.date
                });
            });
        });
        // Sort all transactions by date descending
        transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        res.json(transactions.slice(0, 50)); // Limit to 50 most recent
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/customers/credit/payment - Log customer debt repayment
router.post('/credit/payment', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { creditId, amount, amountPaid, paymentMethod } = req.body;
    const amt = parseFloat(amount || amountPaid);
    try {
        const result = await db_service_1.prisma.$transaction(async (tx) => {
            const credit = await tx.customerCredit.findFirst({
                where: { id: creditId, branchId }
            });
            if (!credit) {
                throw new Error('Credit record not found');
            }
            if (credit.status === 'PAID') {
                throw new Error('This credit is already fully paid');
            }
            const newDue = Math.max(0, credit.amountDue - amt);
            const newStatus = newDue === 0 ? 'PAID' : 'PARTIALLY_PAID';
            // Record payment
            const payment = await tx.customerPayment.create({
                data: {
                    creditId,
                    amountPaid: amt,
                    paymentMethod
                }
            });
            // Update credit balance
            await tx.customerCredit.update({
                where: { id: creditId },
                data: {
                    amountDue: newDue,
                    status: newStatus
                }
            });
            // Log activity
            const customer = await tx.customer.findUnique({ where: { id: credit.customerId } });
            await tx.activityLog.create({
                data: {
                    branchId,
                    userId: req.user.id,
                    action: 'CREDIT_REPAYMENT',
                    details: `Repayment of ₹${amt} received from customer ${customer?.name} via ${paymentMethod}`
                }
            });
            return { payment, newDue, newStatus };
        });
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
exports.default = router;
