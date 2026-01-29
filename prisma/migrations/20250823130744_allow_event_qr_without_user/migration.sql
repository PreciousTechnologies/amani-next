-- CreateEnum
CREATE TYPE "public"."QRCodeType" AS ENUM ('MEMBERSHIP', 'EVENT', 'RSVP');

-- DropForeignKey
ALTER TABLE "public"."QRCodeToken" DROP CONSTRAINT "QRCodeToken_userId_fkey";

-- AlterTable
ALTER TABLE "public"."QRCodeToken" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "eventId" INTEGER,
ADD COLUMN     "type" "public"."QRCodeType" NOT NULL DEFAULT 'MEMBERSHIP',
ALTER COLUMN "userId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."QRCodeToken" ADD CONSTRAINT "QRCodeToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QRCodeToken" ADD CONSTRAINT "QRCodeToken_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."Event"("id") ON DELETE SET NULL ON UPDATE CASCADE;
