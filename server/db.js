import prismaPkg from '@prisma/client';
const { PrismaClient } = prismaPkg;
// Tidy the Neon connection string so small copy/paste differences cannot break the site.
function cleanUrl(u) {
  if (!u) return u;
  try {
    const x = new URL(u);
    x.searchParams.delete('channel_binding');
    if (x.hostname.includes('-pooler')) x.searchParams.set('pgbouncer', 'true');
    if (!x.searchParams.has('connect_timeout')) x.searchParams.set('connect_timeout', '15');
    return x.toString();
  } catch { return u; }
}
// One client reused across warm serverless invocations.
const g = globalThis;
export const prisma = g.__prisma || (g.__prisma = new PrismaClient({ datasources: { db: { url: cleanUrl(process.env.DATABASE_URL) } } }));
