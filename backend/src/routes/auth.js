import { Router } from 'express';
import { validateLogin, registerUser, startPasswordReset, verifySecurityAnswerAndReset, seedAdminIfMissing } from '../services/authService.js';
import mongoose from 'mongoose';
import User from '../models/User.js';

const router = Router();

import LoginLog from '../models/LoginLog.js';

router.post('/login', async (req, res) => {
  const { email, password, site } = req.body || {};
  const user = await validateLogin(email, password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  try {
    const ip = (req.headers['x-forwarded-for'] || req.ip || '').toString();
    await LoginLog.create({
      userId: new mongoose.Types.ObjectId(user.id),
      email: user.email,
      site: site || undefined,
      ip,
      userAgent: req.headers['user-agent'] || ''
    });
    console.log(`[login] user=${user.email} site=${site || ''} ip=${ip}`);
    await User.updateOne(
      { _id: user.id },
      { $set: { lastLoginAt: new Date(), lastSite: site || undefined, lastIp: ip } }
    );
  } catch (_e) {}
  return res.json({ success: true, user: { email: user.email }, token: user.token });
});

router.post('/register', async (req, res) => {
  const { email, password, securityQuestion, securityAnswer } = req.body || {};
  const result = await registerUser(email, password, securityQuestion, securityAnswer);
  if (!result.success) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

router.post('/forgot/start', async (req, res) => {
  const { email } = req.body || {};
  const info = await startPasswordReset(email);
  if (!info) return res.status(404).json({ success: false, message: 'User not found' });
  return res.json({ success: true, securityQuestion: info.securityQuestion });
});

router.post('/forgot/verify', async (req, res) => {
  const { email, answer, newPassword } = req.body || {};
  const result = await verifySecurityAnswerAndReset(email, answer, newPassword);
  if (!result.success) return res.status(400).json(result);
  return res.json(result);
});

// ensure an admin exists (optional helper)
router.post('/seed-admin', async (_req, res) => {
  await seedAdminIfMissing();
  return res.json({ success: true });
});

export default router;


