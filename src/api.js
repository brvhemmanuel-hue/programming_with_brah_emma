export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch('/api' + path, { method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d.error || 'Something went wrong') + (d.code ? ` [${d.code}]` : ''));
  return d;
}
// Direct browser -> Vercel Blob upload with progress (never goes through the API).
import { upload } from '@vercel/blob/client';
export const uploadDirect = (file, _kind, onProgress) =>
  upload(file.name, file, { access: 'public', handleUploadUrl: '/api/blob-upload', onUploadProgress: (e) => onProgress?.(Math.round(e.percentage)) });
