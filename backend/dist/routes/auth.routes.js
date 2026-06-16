"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_service_1 = require("../services/db.service");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// POST /api/v1/auth/login
router.post('/login', (async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await db_service_1.prisma.user.findUnique({
            where: { username },
            include: { branch: true },
        });
        if (!user) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role, branchId: user.branchId }, auth_middleware_1.JWT_SECRET, { expiresIn: '24h' });
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                branchId: user.branchId,
                branchName: user.branch.name,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/auth/register (Owner registration)
router.post('/register', (async (req, res) => {
    const { username, email, password, branchName, branchAddress, branchPhone } = req.body;
    try {
        const existingUser = await db_service_1.prisma.user.findUnique({ where: { username } });
        if (existingUser) {
            res.status(400).json({ error: 'Username already exists' });
            return;
        }
        const existingBranch = await db_service_1.prisma.branch.findUnique({ where: { name: branchName } });
        if (existingBranch) {
            res.status(400).json({ error: 'Branch name already exists' });
            return;
        }
        // Create branch
        const branch = await db_service_1.prisma.branch.create({
            data: {
                name: branchName,
                address: branchAddress,
                phone: branchPhone,
            },
        });
        // Create owner user
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        const user = await db_service_1.prisma.user.create({
            data: {
                username,
                email,
                passwordHash,
                role: 'OWNER',
                branchId: branch.id,
            },
        });
        // Log action
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId: branch.id,
                userId: user.id,
                action: 'REGISTER_OWNER',
                details: `Owner account ${username} created with branch ${branchName}.`,
            },
        });
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role, branchId: user.branchId }, auth_middleware_1.JWT_SECRET, { expiresIn: '24h' });
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                branchId: user.branchId,
                branchName: branch.name,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// GET /api/v1/auth/me
router.get('/me', auth_middleware_1.authenticateJWT, (async (req, res) => {
    if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }
    try {
        const user = await db_service_1.prisma.user.findUnique({
            where: { id: req.user.id },
            include: { branch: true },
        });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            branchId: user.branchId,
            branchName: user.branch.name,
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// POST /api/v1/auth/users (Owner creates managers/cashiers/workers)
router.post('/users', auth_middleware_1.authenticateJWT, (0, auth_middleware_1.authorizeRoles)('OWNER'), (async (req, res) => {
    const { username, email, password, role } = req.body;
    const ownerBranchId = req.user.branchId;
    try {
        const existingUser = await db_service_1.prisma.user.findUnique({ where: { username } });
        if (existingUser) {
            res.status(400).json({ error: 'Username already taken' });
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        const newUser = await db_service_1.prisma.user.create({
            data: {
                username,
                email,
                passwordHash,
                role,
                branchId: ownerBranchId,
            },
        });
        // Log action
        await db_service_1.prisma.activityLog.create({
            data: {
                branchId: ownerBranchId,
                userId: req.user.id,
                action: 'CREATE_USER',
                details: `Created user ${username} with role ${role}.`,
            },
        });
        res.json({
            message: 'User created successfully',
            user: {
                id: newUser.id,
                username: newUser.username,
                role: newUser.role,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
exports.default = router;
