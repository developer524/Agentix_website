ALTER TABLE "ResearchGrant"
  ADD COLUMN "expiresAt" TIMESTAMP(3),
  ADD COLUMN "termsAcceptedAt" TIMESTAMP(3),
  ADD COLUMN "termsVersion" TEXT,
  ADD COLUMN "maxDevices" INTEGER NOT NULL DEFAULT 3,
  ADD COLUMN "maxConcurrentSessions" INTEGER NOT NULL DEFAULT 2;

ALTER TABLE "ResearchViewSession" ADD COLUMN "deviceId" TEXT;
CREATE INDEX "ResearchViewSession_userId_paperSlug_deviceId_idx" ON "ResearchViewSession"("userId", "paperSlug", "deviceId");
