"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// GET /api/v1/employees - List all staff
router.get('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    try {
        const employees = await db_service_1.prisma.employee.findMany({
            where: { branchId },
            include: {
                attendance: {
                    take: 7, // Last 7 records
                    orderBy: { date: 'desc' }
                },
                salaries: {
                    take: 5,
                    orderBy: { date: 'desc' }
                }
            },
            orderBy: { name: 'asc' }
        });
        res.json(employees);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/employees - Add new employee
router.post('/', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { name, role, phone, salary } = req.body;
    try {
        const emp = await db_service_1.prisma.employee.create({
            data: {
                name,
                role,
                phone,
                salary: parseFloat(salary),
                branchId
            }
        });
        res.json(emp);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// POST /api/v1/employees/attendance - Log daily attendance
router.post('/attendance', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const { employeeId, date, status, checkIn, checkOut } = req.body;
    try {
        const attDate = date ? new Date(date) : new Date();
        attDate.setHours(0, 0, 0, 0);
        // Upsert attendance for employee on date
        const existing = await db_service_1.prisma.attendance.findFirst({
            where: {
                employeeId,
                date: {
                    gte: attDate,
                    lte: new Date(attDate.getTime() + 24 * 60 * 60 * 1000 - 1)
                }
            }
        });
        let record;
        if (existing) {
            record = await db_service_1.prisma.attendance.update({
                where: { id: existing.id },
                data: { status, checkIn, checkOut }
            });
        }
        else {
            record = await db_service_1.prisma.attendance.create({
                data: { employeeId, date: attDate, status, checkIn, checkOut }
            });
        }
        res.json(record);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
// POST /api/v1/employees/salary - Disburse salary
router.post('/salary', auth_middleware_1.authenticateJWT, (async (req, res) => {
    const branchId = req.user.branchId;
    const { employeeId, amount, bonus = 0, advancePaid = 0, paymentMonth } = req.body;
    try {
        const payment = await db_service_1.prisma.$transaction(async (tx) => {
            // Create salary record
            const sal = await tx.salaryPayment.create({
                data: {
                    employeeId,
                    amount: parseFloat(amount),
                    bonus: parseFloat(bonus),
                    advancePaid: parseFloat(advancePaid),
                    paymentMonth,
                }
            });
            // Log salary payment as a staff expense automatically
            const employee = await tx.employee.findUnique({ where: { id: employeeId } });
            await tx.expense.create({
                data: {
                    branchId,
                    category: 'STAFF',
                    amount: parseFloat(amount) + parseFloat(bonus),
                    notes: `Salary payout to ${employee?.name} for month ${paymentMonth}`,
                }
            });
            return sal;
        });
        res.json(payment);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
}));
exports.default = router;
