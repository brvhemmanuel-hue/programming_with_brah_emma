import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import blobRoutes from './routes/blob.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '100kb' })); // uploads never go through the API (Vercel ~4.5MB limit)
app.use(cookieParser());
app.get('/api/health', (_q, s) => s.json({ ok: true }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), authRoutes);
app.use('/api/blob-upload', blobRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);
app.use('/api', (_q, s) => s.status(404).json({ error: 'Not found' }));
app.use((err, _q, res, _n) => { console.error(err); res.status(500).json({ error: 'Server error' }); });
export default app;
