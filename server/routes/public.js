import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, optionalAuth } from '../auth.js';
// Everything here is open to every visitor: no account needed.
const r = Router();
r.get('/courses', ah(async (_q, res) => {
  const courses = await prisma.course.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' },
    include: { _count: { select: { lessons: true } } } });
  res.json({ courses });
}));
r.get('/courses/:slug', optionalAuth, ah(async (req, res) => {
  const course = await prisma.course.findUnique({ where: { slug: req.params.slug },
    include: { lessons: { orderBy: { position: 'asc' }, select: { id: true, title: true, position: true, youtubeId: true, resourceUrl: true, resourceName: true } } } });
  if (!course || (!course.published && req.user?.role !== 'ADMIN')) return res.status(404).json({ error: 'Course not found' });
  res.json({ course });
}));
export default r;
