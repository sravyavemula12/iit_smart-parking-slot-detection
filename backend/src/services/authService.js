import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// In-memory user store
// user: { email, password, securityQuestion, securityAnswer }
const USERS = [
  { email: 'neha@gmail.com', password: '54', securityQuestion: 'Favorite color?', securityAnswer: 'blue' },
  { email: 'sravya@gmail.com', password: '53', securityQuestion: 'Pet name?', securityAnswer: 'oreo' },
  { email: 'harshitha@gmail.com', password: '10', securityQuestion: 'Birth city?', securityAnswer: 'hyderabad' }
];

function isGmail(email) {
  return typeof email === 'string' && email.toLowerCase().endsWith('@gmail.com');
}

export async function registerUser(email, password, securityQuestion, securityAnswer) {
  if (!isGmail(email)) {
    return { success: false, message: 'Only @gmail.com emails are allowed' };
  }
  const exists = await User.findOne({ email: new RegExp(`^${email}$`, 'i') });
  if (exists) {
    return { success: false, message: 'User already exists' };
  }
  const passwordStr = String(password);
  const hasMinLength = passwordStr.length >= 8;
  const hasLetter = /[A-Za-z]/.test(passwordStr);
  const hasNumber = /\d/.test(passwordStr);
  if (!hasMinLength || !hasLetter || !hasNumber) {
    return { success: false, message: 'Password must be 8+ chars, include letters and numbers' };
  }
  if (!securityQuestion || !securityAnswer) {
    return { success: false, message: 'Security question and answer are required' };
  }
  const passwordHash = await bcrypt.hash(passwordStr, 10);
  const securityAnswerHash = await bcrypt.hash(String(securityAnswer), 10);
  await User.create({ email, passwordHash, securityQuestion, securityAnswerHash, role: 'user' });
  return { success: true };
}

export async function validateLogin(email, password) {
  const found = await User.findOne({ email: new RegExp(`^${String(email)}$`, 'i') });
  if (!found) return null;
  const ok = await bcrypt.compare(String(password), found.passwordHash);
  if (!ok) return null;
  const token = jwt.sign({ sub: found._id, role: found.role, email: found.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '2h' });
  return { id: String(found._id), email: found.email, token };
}

export async function startPasswordReset(email) {
  const found = await User.findOne({ email: new RegExp(`^${String(email)}$`, 'i') });
  if (!found) return null;
  return { email: found.email, securityQuestion: found.securityQuestion };
}

export async function verifySecurityAnswerAndReset(email, answer, newPassword) {
  const found = await User.findOne({ email: new RegExp(`^${String(email)}$`, 'i') });
  if (!found) return { success: false, message: 'User not found' };
  const answerOk = await bcrypt.compare(String(answer), found.securityAnswerHash);
  if (!answerOk) return { success: false, message: 'Incorrect answer' };
  const passwordStr = String(newPassword);
  const hasMinLength = passwordStr.length >= 8;
  const hasLetter = /[A-Za-z]/.test(passwordStr);
  const hasNumber = /\d/.test(passwordStr);
  if (!hasMinLength || !hasLetter || !hasNumber) {
    return { success: false, message: 'Password must be 8+ chars, include letters and numbers' };
  }
  found.passwordHash = await bcrypt.hash(passwordStr, 10);
  await found.save();
  return { success: true };
}

export async function seedAdminIfMissing() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@gmail.com';
  const exists = await User.findOne({ email: adminEmail });
  if (exists) return;
  const password = process.env.ADMIN_PASSWORD || 'Admin1234';
  const passwordHash = await bcrypt.hash(password, 10);
  const securityQuestion = 'Admin key?';
  const securityAnswerHash = await bcrypt.hash(process.env.ADMIN_ANSWER || 'root', 10);
  await User.create({ email: adminEmail, passwordHash, securityQuestion, securityAnswerHash, role: 'admin' });
}


