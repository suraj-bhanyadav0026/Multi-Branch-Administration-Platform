"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/inventory - Get all inventory items
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const items = await db_service_1.prisma.inventory.findMany({
            where: { branchId },
            include: { category: true },
            orderBy: { name: 'asc' }
        });
        res.json(items);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/inventory - Create a new inventory item
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { name, categoryName, unit, currentStock = 0, minStockLevel = 10, unitCost = 0, expiryDate } = req.body;
    try {
        // Resolve Category
        let categoryId = null;
        if (categoryName) {
            let category = await db_service_1.prisma.category.findUnique({ where: { name: categoryName } });
            if (!category) {
                category = await db_service_1.prisma.category.create({ data: { name: categoryName } });
            }
            categoryId = category.id;
        }
        const item = await db_service_1.prisma.inventory.create({
            data: {
                name,
                branchId,
                categoryId,
                unit,
                currentStock: parseFloat(currentStock),
                minStockLevel: parseFloat(minStockLevel),
                unitCost: parseFloat(unitCost),
                expiryDate: expiryDate ? new Date(expiryDate) : null,
            }
        });
        // Log initial transaction if stock is > 0
        if (currentStock > 0) {
            await db_service_1.prisma.inventoryTransaction.create({
                data: {
                    inventoryId: item.id,
                    type: 'STOCK_IN',
                    quantity: parseFloat(currentStock),
                    unitCost: parseFloat(unitCost),
                    totalCost: parseFloat(currentStock) * parseFloat(unitCost),
                    notes: 'Initial stock setup'
                }
            });
        }
        res.json(item);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// POST /api/v1/inventory/transaction - Restock or adjust inventory (STOCK_IN / STOCK_OUT / WASTE)
router.post('/transaction', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { inventoryId, type, quantity, unitCost = 0, vendorId, notes } = req.body;
    const qty = parseFloat(quantity);
    const cost = parseFloat(unitCost);
    try {
        const result = await db_service_1.prisma.$transaction(async (tx) => {
            const inventory = await tx.inventory.findFirst({
                where: { id: inventoryId, branchId }
            });
            if (!inventory) {
                throw new Error('Inventory item not found');
            }
            let newStock = inventory.currentStock;
            let finalUnitCost = inventory.unitCost;
            if (type === 'STOCK_IN') {
                newStock += qty;
                // Recalculate moving average unit cost
                if (inventory.currentStock + qty > 0) {
                    finalUnitCost = ((inventory.currentStock * inventory.unitCost) + (qty * cost)) / (inventory.currentStock + qty);
                }
                else {
                    finalUnitCost = cost;
                }
                // Handle Vendor Outstanding Balance if purchased on credit from a vendor
                if (vendorId) {
                    const totalCost = qty * cost;
                    await tx.vendor.update({
                        where: { id: vendorId },
                        data: { outstandingBalance: { increment: totalCost } }
                    });
                }
            }
            else if (type === 'STOCK_OUT' || type === 'WASTE') {
                newStock = Math.max(0, inventory.currentStock - qty);
                // If wastage, log to WasteLog for consolidated reports
                if (type === 'WASTE') {
                    await tx.wasteLog.create({
                        data: {
                            branchId,
                            itemName: inventory.name,
                            quantity: qty,
                            unit: inventory.unit,
                            cost: qty * inventory.unitCost,
                            reason: notes || 'Manual waste log',
                        }
                    });
                }
            }
            // Update Inventory
            const updatedInventory = await tx.inventory.update({
                where: { id: inventoryId },
                data: {
                    currentStock: newStock,
                    unitCost: finalUnitCost
                }
            });
            // Log transaction
            const transaction = await tx.inventoryTransaction.create({
                data: {
                    inventoryId,
                    type,
                    quantity: qty,
                    unitCost: cost || inventory.unitCost,
                    totalCost: qty * (cost || inventory.unitCost),
                    vendorId,
                    notes
                }
            });
            // Audit Log
            await tx.activityLog.create({
                data: {
                    branchId,
                    userId: req.user.id,
                    action: `STOCK_ADJUST_${type}`,
                    details: `Adjusted ${inventory.name}: ${type} of ${qty} ${inventory.unit}. Stock: ${newStock}`
                }
            });
            return { updatedInventory, transaction };
        });
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// GET /api/v1/inventory/low-stock - Get low stock items
router.get('/low-stock', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const lowStock = await db_service_1.prisma.inventory.findMany({
            where: {
                branchId,
                currentStock: { lte: db_service_1.prisma.inventory.fields.minStockLevel }
            },
            include: { category: true }
        });
        res.json(lowStock);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
