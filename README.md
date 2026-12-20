# Programming with Brah Emma

**New to deploying? Start with `DEPLOYMENT_GUIDE.md`.**

React (Vite) + Express (Vercel Serverless) + Neon Postgres (Prisma) + YouTube video + installable PWA.

## Database files
The `database` folder has plain SQL you can paste into the Neon SQL Editor: `neon-database.sql` (creates tables), `create-admin.sql` (creates the admin login), `migrate-latest.sql` (only for older setups).

## Run locally
1. `cp .env.example .env` and fill it in (Neon, Vercel Blob, secrets).
2. `npm install` (runs `prisma generate`)
3. `npm run migrate:dev` (uses DIRECT_URL) then `npm run seed` (creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD)
4. `npm run dev` → site on http://localhost:5173, API on :4000 (proxied)

## Environment variables (Vercel → Settings → Environment Variables)
Set each for **Production** and **Preview** separately (use a Neon branch for Preview).
| Variable | Notes |
|---|---|
| DATABASE_URL | Neon **pooled** string (host has `-pooler`), add `&pgbouncer=true` |
| DIRECT_URL | Neon **direct** string, used by migrations only |
| JWT_SECRET | long random string |
| ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME | used by `npm run seed` |
| BLOB_READ_WRITE_TOKEN | added automatically when you connect the Blob store |

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. Vercel → Add New Project → import the repo. Root Directory: repo root. Framework: Vite. Build Command: `npm run build`. Output: `dist`.
3. Add all environment variables above, then deploy.
4. Run migrations once from your computer, with the **direct** URL: `DATABASE_URL=<direct> DIRECT_URL=<direct> npx prisma migrate deploy` (run again after each schema change; never per request). Then `npm run seed` against the same DB.
5. Domains → add your custom domain. Update `CLIENT_URL` to it and redeploy.
6. Test live: open `/admin/login`, log in as admin, add a course and a lesson; then open the public site and watch it without logging in.

Frontend and API share one domain, so the auth cookie (HttpOnly, Secure, SameSite=Lax) works without cross-site problems.

## Videos (YouTube) and files (Vercel Blob)
- **Videos:** upload to YouTube (set visibility to **Unlisted**), then in Admin → Lessons → Add lesson paste the link. Any normal YouTube link works. Use "change link" to fix one later. Unlisted videos are not truly private: anyone given the link could watch.
- **Thumbnails and PDF/PPT/Word files:** uploaded from the Admin page straight to **Vercel Blob** (max 100 MB each). Files get hard-to-guess URLs, shown on the course page, but they are not password-protected.
- **Create the Blob store:** Vercel project → Storage → Create → Blob → choose **Public** → connect to this project (all environments). Vercel adds `BLOB_READ_WRITE_TOKEN` for you. For local dev run `npx vercel env pull .env` or paste the token into `.env`.
- Hobby plan has a free Blob allowance; check Vercel → Usage for the current limits.

## PWA
- Replace the logo here (all generated from your photo): `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png` (keep logo inside the centre 80%), `apple-touch-icon.png` (180×180), `public/favicon.ico`, and `public/icons/me.jpg` (hero photo).
- Service worker (`vite.config.js`): app shell precached; course images stale-while-revalidate; `/api/courses` network-first; all other `/api/*`, signed video/file URLs are never cached.
- Offline: `public/offline.html` is a branded fallback with a Retry button; an offline banner shows in the app; videos need internet.
- Install: Android/desktop use the captured `beforeinstallprompt` (navbar button + dashboard banner); iOS shows “Tap Share, then Add to Home Screen”.
- Not included: custom iOS splash images (iOS uses background colour + icon) and web push (optional later phase: add a `PushSubscription` table, VAPID keys, a `/api/push/subscribe` route and a cron/admin action that sends “new lesson added”).

### Verify installability
Chrome DevTools → Application: Manifest (no errors, icons load) → Service Workers (activated) → Lighthouse (PWA, Performance, Accessibility, Best Practices, aim 90+). Then test on a real Android phone (Chrome → Install app) and iPhone (Safari → Share → Add to Home Screen)and a video in landscape fullscreen.

## Payments
Removed: every course is free and open. Visitors need no account. Only the admin logs in (at `/admin/login`). (Paid courses can be added back later.)

## Not implemented yet
Email (password reset/receipts), course editing UI for existing lessons (create/delete only), Vercel Blob expiring-token URLs (signed URLs are unguessable but do not expire; enable Vercel Blob token auth or move to R2 presigned URLs for expiry).
