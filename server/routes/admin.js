import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, requireAdmin } from '../auth.js';
const r = Router();
r.use(requireAdmin);
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const courseData = (b) => ({ title: b.title?.trim(), description: b.description?.trim() || '',
  thumbnailUrl: b.thumbnailUrl || null, published: !!b.published });
function ytId(v) {
  if (!v) return null; v = String(v).trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v), h = u.hostname.replace(/^(www|m)\./, ''); let id = null;
    if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (h === 'youtube.com' || h === 'youtube-nocookie.com')
      id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/) || [])[1];
    return /^[\w-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}
const lessonData = (b) => ({ title: b.title?.trim(), position: Number(b.position) || 1, isFreePreview: !!b.isFreePreview,
  youtubeId: ytId(b.youtubeUrl), resourceUrl: b.resourceUrl || null, resourceName: b.resourceName || null });

r.get('/stats', ah(async (_q, res) => {
  const [courses, lessons] = await Promise.all([prisma.course.count(), prisma.lesson.count()]);
  res.json({ courses, lessons });
}));
r.get('/courses', ah(async (_q, res) => res.json({ courses: await prisma.course.findMany({ orderBy: { createdAt: 'desc' }, include: { lessons: { orderBy: { position: 'asc' } } } }) })));
r.post('/courses', ah(async (req, res) => {
  const d = courseData(req.body); if (!d.title) return res.status(400).json({ error: 'Title required' });
  let slug = slugify(d.title); if (await prisma.course.findUnique({ where: { slug } })) slug += '-' + Date.now().toString(36);
  res.json({ course: await prisma.course.create({ data: { ...d, slug } }) });
}));
r.put('/courses/:id', ah(async (req, res) => {
  const b = req.body || {}, data = {};
  if (b.title !== undefined) { const t = String(b.title).trim(); if (!t) return res.status(400).json({ error: 'Title is required' }); data.title = t; }
  if (b.description !== undefined) data.description = String(b.description).trim();
  if (b.thumbnailUrl !== undefined) data.thumbnailUrl = b.thumbnailUrl || null;
  if (b.published !== undefined) data.published = !!b.published;
  res.json({ course: await prisma.course.update({ where: { id: req.params.id }, data }) });
}));
r.delete('/courses/:id', ah(async (req, res) => { await prisma.course.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }));
r.post('/courses/:id/lessons', ah(async (req, res) => {
  const d = lessonData(req.body); if (!d.title) return res.status(400).json({ error: 'Title required' });
  if (req.body.youtubeUrl && !d.youtubeId) return res.status(400).json({ error: 'That is not a valid YouTube link' });
  res.json({ lesson: await prisma.lesson.create({ data: { ...d, courseId: req.params.id } }) });
}));
r.put('/lessons/:id', ah(async (req, res) => {
  const b = req.body || {}, data = {};
  if (b.title !== undefined) { data.title = String(b.title).trim(); if (!data.title) return res.status(400).json({ error: 'Title is required' }); }
  if (b.position !== undefined) data.position = Number(b.position) || 1;
  if (b.isFreePreview !== undefined) data.isFreePreview = !!b.isFreePreview;
  if (b.resourceUrl !== undefined) { data.resourceUrl = b.resourceUrl || null; data.resourceName = b.resourceUrl ? (b.resourceName || null) : null; }
  if (b.youtubeUrl !== undefined) {
    const id = ytId(b.youtubeUrl);
    if (b.youtubeUrl && !id) return res.status(400).json({ error: 'That is not a valid YouTube link' });
    data.youtubeId = id;
  }
  res.json({ lesson: await prisma.lesson.update({ where: { id: req.params.id }, data }) });
}));
r.delete('/lessons/:id', ah(async (req, res) => { await prisma.lesson.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }));
export default r;
