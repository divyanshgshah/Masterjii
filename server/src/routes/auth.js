import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { signToken, authRequired } from '../middleware/auth.js';
import { sanitizeUser } from '../utils/helpers.js';

const router = Router();

router.post('/register', (req, res) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const id = uuid();
  const password_hash = bcrypt.hashSync(password, 10);
  db.prepare(
    'INSERT INTO users (id, email, password_hash, name, phone, role) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, email.toLowerCase(), password_hash, name.trim(), phone || null, 'student');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = signToken({ id: user.id, email: user.email, role: user.role });
  res.status(201).json({ token, user: sanitizeUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = signToken({ id: user.id, email: user.email, role: user.role });
  res.json({ token, user: sanitizeUser(user) });
});

router.get('/me', authRequired, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: sanitizeUser(user) });
});

router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) {
    return res.json({ message: 'If that email exists, a reset link has been sent.' });
  }

  const reset_token = uuid();
  const reset_expires = Math.floor(Date.now() / 1000) + 3600;
  db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?').run(
    reset_token, reset_expires, user.id
  );

  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/#/lms/reset-password?token=${reset_token}`;
  if (process.env.NODE_ENV !== 'production') {
    console.log('[DEV] Password reset URL:', resetUrl);
  }

  res.json({
    message: 'If that email exists, a reset link has been sent.',
    ...(process.env.NODE_ENV !== 'production' && { resetUrl }),
  });
});

router.post('/reset-password', (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    return res.status(400).json({ error: 'Token and new password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const user = db.prepare(
    'SELECT * FROM users WHERE reset_token = ? AND reset_expires > ?'
  ).get(token, Math.floor(Date.now() / 1000));

  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  db.prepare(
    'UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?'
  ).run(password_hash, user.id);

  res.json({ message: 'Password updated successfully' });
});

export default router;
