import { Router } from 'express';
import { handleUpload } from '@vercel/blob/client';
import { ah, optionalAuth } from '../auth.js';
// Browser -> Vercel Blob direct uploads (files never pass through the API, so Vercel's ~4.5 MB limit does not apply).
// Only a logged-in admin can get an upload token. Vercel's own "upload completed" callback is verified by the SDK.
const r = Router();
r.post('/', optionalAuth, ah(async (req, res) => {
  try {
    const json = await handleUpload({
      body: req.body, request: req,
      onBeforeGenerateToken: async () => {
        if (!req.user || req.user.role !== 'ADMIN') throw new Error('Admins only');
        return {
          allowedContentTypes: ['image/*', 'application/pdf', 'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
          maximumSizeInBytes: 100 * 1024 * 1024, addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    res.json(json);
  } catch (e) { res.status(400).json({ error: e.message }); }
}));
export default r;
