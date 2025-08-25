-- CreateEnum
CREATE TYPE "public"."ReportStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'REVIEWED', 'APPROVED', 'PUBLISHED');

-- CreateTable
CREATE TABLE "public"."CellWeeklyReport" (
    "id" SERIAL NOT NULL,
    "cellId" INTEGER NOT NULL,
    "zoneId" INTEGER NOT NULL,
    "reportDate" TIMESTAMP(3) NOT NULL,
    "men" INTEGER NOT NULL DEFAULT 0,
    "women" INTEGER NOT NULL DEFAULT 0,
    "youth" INTEGER NOT NULL DEFAULT 0,
    "children" INTEGER NOT NULL DEFAULT 0,
    "visitors" INTEGER NOT NULL DEFAULT 0,
    "newBelievers" INTEGER NOT NULL DEFAULT 0,
    "baptisms" INTEGER NOT NULL DEFAULT 0,
    "classAttendance" INTEGER NOT NULL DEFAULT 0,
    "evangelism" INTEGER NOT NULL DEFAULT 0,
    "funerals" INTEGER NOT NULL DEFAULT 0,
    "weddings" INTEGER NOT NULL DEFAULT 0,
    "thanksgiving" INTEGER NOT NULL DEFAULT 0,
    "followUps" INTEGER NOT NULL DEFAULT 0,
    "activities" TEXT,
    "prayerRequests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "testimonies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "public"."ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "submittedById" INTEGER,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CellWeeklyReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ZoneWeeklyAggregate" (
    "id" SERIAL NOT NULL,
    "zoneId" INTEGER NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "totalMen" INTEGER NOT NULL DEFAULT 0,
    "totalWomen" INTEGER NOT NULL DEFAULT 0,
    "totalYouth" INTEGER NOT NULL DEFAULT 0,
    "totalChildren" INTEGER NOT NULL DEFAULT 0,
    "totalVisitors" INTEGER NOT NULL DEFAULT 0,
    "totalNewBelievers" INTEGER NOT NULL DEFAULT 0,
    "totalBaptisms" INTEGER NOT NULL DEFAULT 0,
    "totalClassAttendance" INTEGER NOT NULL DEFAULT 0,
    "totalEvangelism" INTEGER NOT NULL DEFAULT 0,
    "funerals" INTEGER NOT NULL DEFAULT 0,
    "weddings" INTEGER NOT NULL DEFAULT 0,
    "thanksgiving" INTEGER NOT NULL DEFAULT 0,
    "followUps" INTEGER NOT NULL DEFAULT 0,
    "cellsCount" INTEGER NOT NULL DEFAULT 0,
    "reportDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "public"."ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ZoneWeeklyAggregate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."HalfYearDevelopmentReport" (
    "id" SERIAL NOT NULL,
    "periodLabel" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "totalAttendance" INTEGER NOT NULL DEFAULT 0,
    "totalSalvations" INTEGER NOT NULL DEFAULT 0,
    "totalBaptisms" INTEGER NOT NULL DEFAULT 0,
    "totalVisitors" INTEGER NOT NULL DEFAULT 0,
    "totalClassAttendance" INTEGER NOT NULL DEFAULT 0,
    "activeZones" INTEGER NOT NULL DEFAULT 0,
    "activeCells" INTEGER NOT NULL DEFAULT 0,
    "growthRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "financialIncome" INTEGER NOT NULL DEFAULT 0,
    "financialExpenses" INTEGER NOT NULL DEFAULT 0,
    "projects" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "leadershipNotes" TEXT,
    "achievements" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "challenges" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "futureGoals" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "public"."ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HalfYearDevelopmentReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CellWeeklyReport_zoneId_reportDate_idx" ON "public"."CellWeeklyReport"("zoneId", "reportDate");

-- CreateIndex
CREATE INDEX "CellWeeklyReport_cellId_reportDate_idx" ON "public"."CellWeeklyReport"("cellId", "reportDate");

-- CreateIndex
CREATE INDEX "CellWeeklyReport_submittedById_idx" ON "public"."CellWeeklyReport"("submittedById");

-- CreateIndex
CREATE INDEX "CellWeeklyReport_submittedAt_idx" ON "public"."CellWeeklyReport"("submittedAt");

-- CreateIndex
CREATE INDEX "ZoneWeeklyAggregate_zoneId_periodStart_periodEnd_idx" ON "public"."ZoneWeeklyAggregate"("zoneId", "periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "ZoneWeeklyAggregate_reportDate_idx" ON "public"."ZoneWeeklyAggregate"("reportDate");

-- CreateIndex
CREATE INDEX "HalfYearDevelopmentReport_periodStart_periodEnd_idx" ON "public"."HalfYearDevelopmentReport"("periodStart", "periodEnd");

-- AddForeignKey
ALTER TABLE "public"."CellWeeklyReport" ADD CONSTRAINT "CellWeeklyReport_cellId_fkey" FOREIGN KEY ("cellId") REFERENCES "public"."Cell"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CellWeeklyReport" ADD CONSTRAINT "CellWeeklyReport_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "public"."Zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CellWeeklyReport" ADD CONSTRAINT "CellWeeklyReport_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ZoneWeeklyAggregate" ADD CONSTRAINT "ZoneWeeklyAggregate_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "public"."Zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
