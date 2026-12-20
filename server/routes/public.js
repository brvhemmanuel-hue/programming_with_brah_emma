import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, optionalAuth, requireAuth } from '../auth.js';
const r = Router();
const enrolled = async (user, courseId) =>
  !!user && (user.role === 'ADMIN' || !!(await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId } } })));

r.get('/courses', ah(async (_q, res) => {
  const courses = await prisma.course.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' }, include: { _count: { select: { lessons: true } } } });
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
  res.json({ courses });
}));
r.get('/courses/:slug', optionalAuth, ah(async (req, res) => {
  const c = await prisma.course.findUnique({ where: { slug: req.params.slug }, include: { lessons: { orderBy: { position: 'asc' }, select: { id: true, title: true, position: true, isFreePreview: true } } } });
  if (!c || (!c.published && req.user?.role !== 'ADMIN')) return res.status(404).json({ error: 'Course not found' });
  const done = req.user ? await prisma.progress.findMany({ where: { userId: req.user.id, lesson: { courseId: c.id } }, select: { lessonId: true } }) : [];
  res.json({ course: c, enrolled: await enrolled(req.user, c.id), completed: done.map((d) => d.lessonId) });
}));
r.get('/lessons/:id/play', optionalAuth, ah(async (req, res) => {
  const l = await prisma.lesson.findUnique({ where: { id: req.params.id } });
  if (!l) return res.status(404).json({ error: 'Lesson not found' });
  if (!l.isFreePreview && !(await enrolled(req.user, l.courseId))) return res.status(403).json({ error: 'Enroll to watch this lesson' });
  res.setHeader('Cache-Control', 'no-store');
  res.json({ title: l.title, youtubeId: l.youtubeId,
    resourceUrl: l.resourceUrl, resourceName: l.resourceName });
}));
r.post('/courses/:id/enroll', requireAuth, ah(async (req, res) => {
  const c = await prisma.course.findUnique({ where: { id: req.params.id } });
  if (!c || !c.published) return res.status(404).json({ error: 'Course not found' });
  await prisma.enrollment.upsert({ where: { userId_courseId: { userId: req.user.id, courseId: c.id } }, update: {}, create: { userId: req.user.id, courseId: c.id } });
  res.json({ enrolled: true });
}));
r.post('/progress', requireAuth, ah(async (req, res) => {
  const { lessonId, completed = true } = req.body || {};
  const l = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!l || !(await enrolled(req.user, l.courseId))) return res.status(403).json({ error: 'Not allowed' });
  const key = { userId_lessonId: { userId: req.user.id, lessonId } };
  if (completed) await prisma.progress.upsert({ where: key, update: {}, create: { userId: req.user.id, lessonId } });
  else await prisma.progress.deleteMany({ where: { userId: req.user.id, lessonId } });
  res.json({ ok: true });
}));
r.get('/me/dashboard', requireAuth, ah(async (req, res) => {
  const en = await prisma.enrollment.findMany({ where: { userId: req.user.id }, include: { course: { include: { lessons: { select: { id: true } } } } } });
  const done = await prisma.progress.findMany({ where: { userId: req.user.id }, select: { lessonId: true } });
  const set = new Set(done.map((d) => d.lessonId));
  res.json({ courses: en.map(({ course: c }) => ({ id: c.id, title: c.title, slug: c.slug, thumbnailUrl: c.thumbnailUrl,
    total: c.lessons.length, completed: c.lessons.filter((l) => set.has(l.id)).length })) });
}));
export default r;
