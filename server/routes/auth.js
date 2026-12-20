import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { ah, setAuthCookie, clearAuthCookie, publicUser, optionalAuth } from '../auth.js';
const r = Router();
r.post('/register', ah(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || (password || '').length < 8)
    return res.status(400).json({ error: 'Enter your name, a valid email and a password of 8+ characters' });
  const e = email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email: e } })) return res.status(409).json({ error: 'Email already registered' });
  const user = await prisma.user.create({ data: { name: name.trim(), email: e, passwordHash: await bcrypt.hash(password, 12) } });
  setAuthCookie(res, user); res.json({ user: publicUser(user) });
}));
r.post('/login', ah(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await prisma.user.findUnique({ where: { email: (email || '').toLowerCase() } });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return res.status(401).json({ error: 'Wrong email or password' });
  setAuthCookie(res, user); res.json({ user: publicUser(user) });
}));
r.post('/logout', (_q, res) => { clearAuthCookie(res); res.json({ ok: true }); });
r.get('/me', optionalAuth, (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));
export default r;
