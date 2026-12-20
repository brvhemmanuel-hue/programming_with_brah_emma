import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { prisma } from './db.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import blobRoutes from './routes/blob.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '100kb' })); // uploads never go through the API (Vercel ~4.5MB limit)
app.use(cookieParser());

// Open /api/health in the browser to check the database connection.
app.get('/api/health', async (_q, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, database: 'connected', courses: await prisma.course.count() });
  } catch (e) {
    console.error('health check failed', e);
    const line = String(e.message || '').split('\n').filter(Boolean).pop() || '';
    res.status(500).json({ ok: false, database: 'failed', code: e.code || e.name,
      hint: line.replace(/postgres(ql)?:\/\/\S+/gi, '[hidden]').slice(0, 220) });
  }
});
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), authRoutes);
app.use('/api/blob-upload', blobRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);
app.use('/api', (_q, s) => s.status(404).json({ error: 'Not found' }));
app.use((err, _q, res, _n) => { console.error(err); res.status(500).json({ error: 'Server error', code: String(err.code || err.name || 'unknown').slice(0, 60) }); });
export default app;
