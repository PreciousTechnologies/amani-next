/*
  Warnings:

  - A unique constraint covering the columns `[believerId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[registrationNumber]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `Cell` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `EventRegistration` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Zone` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."MarriageStatus" AS ENUM ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."EducationLevel" AS ENUM ('NONE', 'PRIMARY', 'SECONDARY', 'DIPLOMA', 'DEGREE', 'MASTERS', 'PHD', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."JobStatus" AS ENUM ('EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'STUDENT', 'RETIRED', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."ChurchPosition" AS ENUM ('MEMBER', 'DEACON', 'ELDER', 'PASTOR', 'BISHOP', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."EventType" ADD VALUE 'CONFERENCE';
ALTER TYPE "public"."EventType" ADD VALUE 'SEMINAR';
ALTER TYPE "public"."EventType" ADD VALUE 'WORKSHOP';
ALTER TYPE "public"."EventType" ADD VALUE 'OUTREACH';
ALTER TYPE "public"."EventType" ADD VALUE 'FELLOWSHIP';

-- DropForeignKey
ALTER TABLE "public"."EventRegistration" DROP CONSTRAINT "EventRegistration_userId_fkey";

-- AlterTable
ALTER TABLE "public"."Cell" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "public"."Event" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "endDate" TIMESTAMP(3),
ADD COLUMN     "isGuestEvent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "purpose" TEXT,
ADD COLUMN     "registrationEndDate" TIMESTAMP(3),
ADD COLUMN     "targetedAudience" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "public"."EventRegistration" ADD COLUMN     "accompaniedTotal" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "accompaniedWith" TEXT,
ADD COLUMN     "age" INTEGER,
ADD COLUMN     "arrangeRoom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "arrivalDate" TIMESTAMP(3),
ADD COLUMN     "attendingDate" TIMESTAMP(3),
ADD COLUMN     "birthDate" TIMESTAMP(3),
ADD COLUMN     "cell" TEXT,
ADD COLUMN     "cellPhone" TEXT,
ADD COLUMN     "centre" TEXT,
ADD COLUMN     "churchPosition" TEXT,
ADD COLUMN     "citizenship" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "departureDate" TIMESTAMP(3),
ADD COLUMN     "email" TEXT,
ADD COLUMN     "firstName" TEXT,
ADD COLUMN     "flightTimeArrival" TEXT,
ADD COLUMN     "flightTimeDeparture" TEXT,
ADD COLUMN     "gender" "public"."Gender",
ADD COLUMN     "informationSource" TEXT,
ADD COLUMN     "isGuest" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "marriageStatus" TEXT,
ADD COLUMN     "middleName" TEXT,
ADD COLUMN     "passportNo" TEXT,
ADD COLUMN     "paymentMode" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "photo" TEXT,
ADD COLUMN     "postalAddress" TEXT,
ADD COLUMN     "recordDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "region" TEXT,
ADD COLUMN     "registrationNumber" TEXT,
ADD COLUMN     "roomPreference" TEXT,
ADD COLUMN     "title" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "workPhone" TEXT,
ADD COLUMN     "zone" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "areaId" INTEGER,
ADD COLUMN     "attendedClasses" TEXT,
ADD COLUMN     "believerId" INTEGER,
ADD COLUMN     "birthDate" TIMESTAMP(3),
ADD COLUMN     "birthPlace" TEXT,
ADD COLUMN     "cellId" INTEGER,
ADD COLUMN     "centreId" INTEGER,
ADD COLUMN     "churchPosition" "public"."ChurchPosition",
ADD COLUMN     "classLevel" TEXT,
ADD COLUMN     "countryId" INTEGER,
ADD COLUMN     "districtId" INTEGER,
ADD COLUMN     "educationLevel" "public"."EducationLevel",
ADD COLUMN     "houseDescription" TEXT,
ADD COLUMN     "houseNumber" TEXT,
ADD COLUMN     "houseStatus" TEXT,
ADD COLUMN     "jobStatus" "public"."JobStatus",
ADD COLUMN     "marriageStatus" "public"."MarriageStatus",
ADD COLUMN     "postalAddress" TEXT,
ADD COLUMN     "regionId" INTEGER,
ADD COLUMN     "registrationDate" TIMESTAMP(3),
ADD COLUMN     "registrationNumber" TEXT,
ADD COLUMN     "residence" TEXT,
ADD COLUMN     "serviceRegionId" INTEGER,
ADD COLUMN     "street" TEXT;

-- AlterTable
ALTER TABLE "public"."Zone" ADD COLUMN     "areaId" INTEGER,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "families" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "houses" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "public"."Country" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Region" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "countryId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."District" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "regionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "District_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ServiceRegion" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "countryId" INTEGER NOT NULL,
    "regionId" INTEGER NOT NULL,
    "districtId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceRegion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ServiceCentre" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "countryId" INTEGER NOT NULL,
    "regionId" INTEGER NOT NULL,
    "districtId" INTEGER NOT NULL,
    "serviceRegionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCentre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ServiceArea" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "centreId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceArea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ServiceCell" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "houses" INTEGER NOT NULL DEFAULT 0,
    "families" INTEGER NOT NULL DEFAULT 0,
    "zoneId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCell_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SundayOffering" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "registrationNumber" TEXT,
    "serviceRegionId" INTEGER,
    "centreId" INTEGER,
    "areaId" INTEGER,
    "zoneId" INTEGER,
    "cellId" INTEGER,
    "sundayDate" TIMESTAMP(3) NOT NULL,
    "tithe" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "charity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gratitude" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gospel" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "firstfruits" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "construction" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "others" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "recordedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SundayOffering_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Country_code_key" ON "public"."Country"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Region_code_key" ON "public"."Region"("code");

-- CreateIndex
CREATE UNIQUE INDEX "District_code_key" ON "public"."District"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceRegion_code_key" ON "public"."ServiceRegion"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceCentre_code_key" ON "public"."ServiceCentre"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceArea_code_key" ON "public"."ServiceArea"("code");

-- CreateIndex
CREATE INDEX "SundayOffering_userId_sundayDate_idx" ON "public"."SundayOffering"("userId", "sundayDate");

-- CreateIndex
CREATE INDEX "SundayOffering_sundayDate_idx" ON "public"."SundayOffering"("sundayDate");

-- CreateIndex
CREATE INDEX "EventRegistration_eventId_isGuest_idx" ON "public"."EventRegistration"("eventId", "isGuest");

-- CreateIndex
CREATE UNIQUE INDEX "User_believerId_key" ON "public"."User"("believerId");

-- CreateIndex
CREATE UNIQUE INDEX "User_registrationNumber_key" ON "public"."User"("registrationNumber");

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "public"."Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "public"."Region"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "public"."District"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_serviceRegionId_fkey" FOREIGN KEY ("serviceRegionId") REFERENCES "public"."ServiceRegion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_centreId_fkey" FOREIGN KEY ("centreId") REFERENCES "public"."ServiceCentre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "public"."ServiceArea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_cellId_fkey" FOREIGN KEY ("cellId") REFERENCES "public"."ServiceCell"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Zone" ADD CONSTRAINT "Zone_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "public"."ServiceArea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EventRegistration" ADD CONSTRAINT "EventRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Region" ADD CONSTRAINT "Region_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "public"."Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."District" ADD CONSTRAINT "District_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "public"."Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceRegion" ADD CONSTRAINT "ServiceRegion_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "public"."Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceRegion" ADD CONSTRAINT "ServiceRegion_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "public"."Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceRegion" ADD CONSTRAINT "ServiceRegion_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "public"."District"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceCentre" ADD CONSTRAINT "ServiceCentre_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "public"."Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceCentre" ADD CONSTRAINT "ServiceCentre_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "public"."Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceCentre" ADD CONSTRAINT "ServiceCentre_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "public"."District"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceCentre" ADD CONSTRAINT "ServiceCentre_serviceRegionId_fkey" FOREIGN KEY ("serviceRegionId") REFERENCES "public"."ServiceRegion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceArea" ADD CONSTRAINT "ServiceArea_centreId_fkey" FOREIGN KEY ("centreId") REFERENCES "public"."ServiceCentre"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ServiceCell" ADD CONSTRAINT "ServiceCell_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "public"."Zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_serviceRegionId_fkey" FOREIGN KEY ("serviceRegionId") REFERENCES "public"."ServiceRegion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_centreId_fkey" FOREIGN KEY ("centreId") REFERENCES "public"."ServiceCentre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "public"."ServiceArea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "public"."Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SundayOffering" ADD CONSTRAINT "SundayOffering_cellId_fkey" FOREIGN KEY ("cellId") REFERENCES "public"."ServiceCell"("id") ON DELETE SET NULL ON UPDATE CASCADE;
