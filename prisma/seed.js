import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prismaPkg from '@prisma/client';
const { PrismaClient } = prismaPkg;
const prisma = new PrismaClient();
const email = process.env.ADMIN_EMAIL, pw = process.env.ADMIN_PASSWORD;
if (!email || !pw) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');
const passwordHash = await bcrypt.hash(pw, 12);
await prisma.user.upsert({
  where: { email: email.toLowerCase() },
  update: { role: 'ADMIN', passwordHash },
  create: { email: email.toLowerCase(), name: process.env.ADMIN_NAME || 'Admin', role: 'ADMIN', passwordHash },
});
console.log('Admin ready:', email);
await prisma.$disconnect();
