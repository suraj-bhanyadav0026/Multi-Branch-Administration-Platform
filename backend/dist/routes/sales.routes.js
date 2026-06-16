"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/sales - List recent orders
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    try {
        const total = await db_service_1.prisma.salesOrder.count({ where: { branchId } });
        const orders = await db_service_1.prisma.salesOrder.findMany({
            where: { branchId },
            include: {
                items: {
                    include: { product: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        res.json({
            orders,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/sales - Record a Sales Order
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const cashierId = req.user.id;
    const { customerName, customerPhone, discount = 0, paymentMethod, // CASH, UPI, CARD, CREDIT
    dueDate, // Needed if CREDIT
    items // Array of { productId, quantity }
     } = req.body;
    if (!items || items.length === 0) {
        res.status(400).json({ error: 'No items provided for sales order' });
        return;
    }
    try {
        // 1. Fetch product prices and recipes
        const itemsWithPrices = await Promise.all(items.map(async (item) => {
            const product = await db_service_1.prisma.product.findFirst({
                where: { id: item.productId, branchId }
            });
            if (!product) {
                throw new Error(`Product not found or access denied: ${item.productId}`);
            }
            return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.sellingPrice,
                totalPrice: product.sellingPrice * item.quantity,
            };
        }));
        const totalAmount = itemsWithPrices.reduce((sum, item) => sum + item.totalPrice, 0);
        const netAmount = Math.max(0, totalAmount - discount);
        // 2. Perform DB operations inside a Transaction
        const result = await db_service_1.prisma.$transaction(async (tx) => {
            // a. Create Sales Order
            const order = await tx.salesOrder.create({
                data: {
                    branchId,
                    cashierId,
                    customerName,
                    customerPhone,
                    totalAmount,
                    discount,
                    netAmount,
                    paymentMethod,
                }
            });
            // b. Create Order Items
            await tx.salesOrderItem.createMany({
                data: itemsWithPrices.map(item => ({
                    orderId: order.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    totalPrice: item.totalPrice,
                }))
            });
            // c. Deduct stock based on recipe
            for (const item of items) {
                // Fetch recipe and ingredients
                const recipe = await tx.recipe.findUnique({
                    where: { productId: item.productId },
                    include: {
                        ingredients: {
                            include: { inventory: true }
                        }
                    }
                });
                if (recipe) {
                    for (const ingredient of recipe.ingredients) {
                        const deductQty = item.quantity * ingredient.quantity;
                        // Fetch current stock
                        const inventoryItem = await tx.inventory.findUnique({
                            where: { id: ingredient.inventoryId }
                        });
                        if (!inventoryItem)
                            continue;
                        const newStock = Math.max(0, inventoryItem.currentStock - deductQty);
                        // Update Stock
                        await tx.inventory.update({
                            where: { id: ingredient.inventoryId },
                            data: { currentStock: newStock }
                        });
                        // Log Transaction
                        await tx.inventoryTransaction.create({
                            data: {
                                inventoryId: ingredient.inventoryId,
                                type: 'PRODUCTION_USE',
                                quantity: deductQty,
                                unitCost: inventoryItem.unitCost,
                                totalCost: deductQty * inventoryItem.unitCost,
                                notes: `Sales Order #${order.id} deduction`
                            }
                        });
                        // Trigger Low Stock Alerts
                        if (newStock <= inventoryItem.minStockLevel) {
                            await tx.notification.create({
                                data: {
                                    branchId,
                                    title: 'Low Stock Warning',
                                    message: `${inventoryItem.name} stock level is ${newStock.toFixed(2)} ${inventoryItem.unit}, below minimum threshold (${inventoryItem.minStockLevel} ${inventoryItem.unit}).`,
                                    type: 'LOW_STOCK',
                                }
                            });
                        }
                    }
                }
            }
            // d. Handle Credit Customers
            if (paymentMethod === 'CREDIT') {
                if (!customerName || !customerPhone) {
                    throw new Error('Customer details are required for credit purchases');
                }
                // Upsert Customer
                let customer = await tx.customer.findFirst({
                    where: { phone: customerPhone, branchId }
                });
                if (!customer) {
                    customer = await tx.customer.create({
                        data: {
                            name: customerName,
                            phone: customerPhone,
                            branchId
                        }
                    });
                }
                // Create Customer Credit
                const defaultDueDate = new Date();
                defaultDueDate.setDate(defaultDueDate.getDate() + 30); // Default 30 days credit
                await tx.customerCredit.create({
                    data: {
                        customerId: customer.id,
                        salesOrderId: order.id,
                        branchId,
                        amountDue: netAmount,
                        dueDate: dueDate ? new Date(dueDate) : defaultDueDate,
                        status: 'UNPAID'
                    }
                });
            }
            // e. Log audit activity
            await tx.activityLog.create({
                data: {
                    branchId,
                    userId: cashierId,
                    action: 'CREATE_SALE',
                    details: `Recorded sales order #${order.id}. Payment: ${paymentMethod}, Total: ₹${netAmount}`
                }
            });
            return order;
        });
        res.json({ message: 'Sales order recorded successfully', order: result });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// GET /api/v1/sales/reports - Analytical Reports
router.get('/reports', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { period = 'daily' } = req.query; // daily, weekly, monthly, yearly
    const start = new Date();
    if (period === 'daily') {
        start.setHours(0, 0, 0, 0);
    }
    else if (period === 'weekly') {
        start.setDate(start.getDate() - 7);
    }
    else if (period === 'monthly') {
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
    }
    else if (period === 'yearly') {
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
    }
    try {
        const sales = await db_service_1.prisma.salesOrder.findMany({
            where: { branchId, createdAt: { gte: start } },
            include: {
                items: {
                    include: { product: true }
                }
            }
        });
        const totalRevenue = sales.reduce((sum, s) => sum + s.netAmount, 0);
        const totalDiscount = sales.reduce((sum, s) => sum + s.discount, 0);
        const orderCount = sales.length;
        // Payment methods summary
        const payments = { CASH: 0, UPI: 0, CARD: 0, CREDIT: 0 };
        sales.forEach(s => {
            const method = s.paymentMethod;
            if (payments[method] !== undefined) {
                payments[method] += s.netAmount;
            }
        });
        res.json({
            period,
            totalRevenue,
            totalDiscount,
            orderCount,
            paymentBreakdown: payments,
            salesCount: sales.length,
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
