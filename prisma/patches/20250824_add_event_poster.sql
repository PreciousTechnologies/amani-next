-- Manual patch to add posterUrl to Event table
ALTER TABLE "public"."Event"
ADD COLUMN IF NOT EXISTS "posterUrl" TEXT;
