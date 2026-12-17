import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import LoginLog from '../models/LoginLog.js';

const router = Router();

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    if (payload.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const admin = await User.findOne({ email: new RegExp(`^${String(email)}$`, 'i') });
  if (!admin || admin.role !== 'admin') return res.status(401).json({ success: false, message: 'Invalid credentials' });
  const ok = await bcrypt.compare(String(password), admin.passwordHash);
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  return res.json({ success: true, token: jwt.sign({ sub: admin._id, role: 'admin', email: admin.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '2h' }) });
});

router.get('/users', requireAdmin, async (req, res) => {
  const users = await User.find({}, { email: 1, role: 1, createdAt: 1, lastLoginAt: 1, lastSite: 1, lastIp: 1 }).sort({ createdAt: -1 }).lean();
  return res.json({ users });
});

router.get('/logins', requireAdmin, async (req, res) => {
  const { limit = 50 } = req.query;
  const logs = await LoginLog.find({}, { email: 1, site: 1, ip: 1, userAgent: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 200))
    .lean();
  return res.json({ logs });
});

export default router;



