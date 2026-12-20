import jwt from 'jsonwebtoken';
import { prisma } from './db.js';
const secret = () => { if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET missing'); return process.env.JWT_SECRET; };
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export function setAuthCookie(res, user) {
  const token = jwt.sign({ id: user.id }, secret(), { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 864e5, path: '/' });
}
export const clearAuthCookie = (res) => res.clearCookie('token', { path: '/' });
export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });
async function load(req) {
  const t = req.cookies?.token; if (!t) return null;
  try { const { id } = jwt.verify(t, secret()); return await prisma.user.findUnique({ where: { id } }); } catch { return null; }
}
export const optionalAuth = ah(async (req, res, next) => { req.user = await load(req); next(); });
export const requireAuth = ah(async (req, res, next) => {
  req.user = await load(req);
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  next();
});
export const requireAdmin = [requireAuth, (req, res, next) =>
  req.user.role === 'ADMIN' ? next() : res.status(403).json({ error: 'Admins only' })];
