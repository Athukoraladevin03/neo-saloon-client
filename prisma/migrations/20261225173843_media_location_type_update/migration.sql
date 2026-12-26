-- CreateEnum
CREATE TYPE "MediaLocation" AS ENUM ('S3', 'SUPABASE');

-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "location" "MediaLocation" NOT NULL DEFAULT 'SUPABASE';
