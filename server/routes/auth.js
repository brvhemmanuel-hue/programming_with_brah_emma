import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { ah, setAuthCookie, clearAuthCookie, publicUser, optionalAuth } from '../auth.js';
// Only the admin has an account. Visitors never log in.
const r = Router();
r.post('/login', ah(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await prisma.user.findUnique({ where: { email: String(email || '').toLowerCase() } });
  if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) return res.status(401).json({ error: 'Wrong email or password' });
  if (user.role !== 'ADMIN') return res.status(403).json({ error: 'This account is not an admin' });
  setAuthCookie(res, user); res.json({ user: publicUser(user) });
}));
r.post('/logout', (_q, res) => { clearAuthCookie(res); res.json({ ok: true }); });
r.get('/me', optionalAuth, (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));
export default r;
