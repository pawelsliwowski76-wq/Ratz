-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "sessionVersion" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Drill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "distanceMinM" REAL NOT NULL,
    "distanceMaxM" REAL,
    "defaultShots" INTEGER NOT NULL,
    "reps" INTEGER NOT NULL DEFAULT 1,
    "timeMode" TEXT NOT NULL DEFAULT 'TOTAL',
    "splitLabel" TEXT,
    "allowedPlatforms" TEXT NOT NULL DEFAULT 'PISTOL',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdById" TEXT,
    CONSTRAINT "Drill_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Result" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "drillId" TEXT NOT NULL,
    "trainedOn" DATETIME NOT NULL,
    "platform" TEXT NOT NULL,
    "holster" TEXT NOT NULL,
    "mainTimeMs" INTEGER NOT NULL,
    "splitTimeMs" INTEGER,
    "shots" INTEGER NOT NULL,
    "alphaHits" INTEGER NOT NULL,
    "isClean" BOOLEAN NOT NULL,
    "ammoUsed" INTEGER,
    "distanceM" REAL,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Result_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Result_drillId_fkey" FOREIGN KEY ("drillId") REFERENCES "Drill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Drill_slug_key" ON "Drill"("slug");

-- CreateIndex
CREATE INDEX "Result_drillId_platform_holster_isClean_mainTimeMs_idx" ON "Result"("drillId", "platform", "holster", "isClean", "mainTimeMs");

-- CreateIndex
CREATE INDEX "Result_userId_drillId_trainedOn_idx" ON "Result"("userId", "drillId", "trainedOn");

-- CreateIndex
CREATE INDEX "Result_createdAt_idx" ON "Result"("createdAt");
