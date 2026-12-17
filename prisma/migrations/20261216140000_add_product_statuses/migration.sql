-- Adds the statuses used by schema.prisma that the database is missing.
-- Only adds enum values: no rows are changed or removed.
ALTER TYPE "ProductStatus" ADD VALUE IF NOT EXISTS 'INACTIVE';
ALTER TYPE "ProductStatus" ADD VALUE IF NOT EXISTS 'DELETED';
