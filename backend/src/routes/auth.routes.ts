import { Router, Response, RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../services/db.service';
import { authenticateJWT, authorizeRoles, AuthenticatedRequest, JWT_SECRET } from '../middleware/auth.middleware';

const router = Router();

// POST /api/v1/auth/login
router.post('/login', (async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await prisma.user.findUnique({
      where: { username },
      include: { branch: true },
    });
    if (!user) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, branchId: user.branchId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/auth/register (Owner registration)
router.post('/register', (async (req, res) => {
  const { username, email, password, branchName, branchAddress, branchPhone } = req.body;
  try {
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      res.status(400).json({ error: 'Username already exists' });
      return;
    }

    const existingBranch = await prisma.branch.findUnique({ where: { name: branchName } });
    if (existingBranch) {
      res.status(400).json({ error: 'Branch name already exists' });
      return;
    }

    // Create branch
    const branch = await prisma.branch.create({
      data: {
        name: branchName,
        address: branchAddress,
        phone: branchPhone,
      },
    });

    // Create owner user
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        role: 'OWNER',
        branchId: branch.id,
      },
    });

    // Log action
    await prisma.activityLog.create({
      data: {
        branchId: branch.id,
        userId: user.id,
        action: 'REGISTER_OWNER',
        details: `Owner account ${username} created with branch ${branchName}.`,
      },
    });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, branchId: user.branchId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// GET /api/v1/auth/me
router.get('/me', authenticateJWT, (async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const user = await prisma.user.findUnique({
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

// POST /api/v1/auth/users (Owner creates managers/cashiers/workers)
router.post('/users', authenticateJWT, authorizeRoles('OWNER'), (async (req: AuthenticatedRequest, res) => {
  const { username, email, password, role } = req.body;
  const ownerBranchId = req.user!.branchId;

  try {
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      res.status(400).json({ error: 'Username already taken' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        role,
        branchId: ownerBranchId,
      },
    });

    // Log action
    await prisma.activityLog.create({
      data: {
        branchId: ownerBranchId,
        userId: req.user!.id,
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}) as RequestHandler);

export default router;
