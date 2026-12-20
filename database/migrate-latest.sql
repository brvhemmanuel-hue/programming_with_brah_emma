-- ONLY if you already ran an older neon-database.sql. Safe to run more than once.
ALTER TABLE "Lesson" ADD COLUMN IF NOT EXISTS "youtubeId" TEXT;
ALTER TABLE "Lesson" ADD COLUMN IF NOT EXISTS "resourceUrl" TEXT;
ALTER TABLE "Lesson" DROP COLUMN IF EXISTS "videoPublicId";
ALTER TABLE "Lesson" DROP COLUMN IF EXISTS "resourcePublicId";
