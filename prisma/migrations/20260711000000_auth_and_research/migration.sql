CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'ADMIN');
CREATE TYPE "ResearchAccess" AS ENUM ('NONE', 'APPROVED', 'DENIED', 'REVOKED');
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
CREATE TYPE "DomainType" AS ENUM ('COMPANY', 'EDUCATION', 'RESEARCH', 'PARTNER');
CREATE TYPE "ResearchEventType" AS ENUM ('CATALOG_VIEW', 'PREVIEW_VIEW', 'REQUEST_STARTED', 'REQUEST_SUBMITTED', 'FULL_PAPER_VIEW');
CREATE TYPE "PageActivityType" AS ENUM ('PAGE_VIEW', 'TAB_HIDDEN', 'COPY_ATTEMPT', 'PRINT_ATTEMPT', 'SHORTCUT_ATTEMPT', 'DEVTOOLS_SHORTCUT');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
  "companyDomain" TEXT,
  "researchAccess" "ResearchAccess" NOT NULL DEFAULT 'NONE',
  "researchApprovedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "lastLoginAt" TIMESTAMP(3),
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Account" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "type" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  "refresh_token" TEXT,
  "access_token" TEXT,
  "expires_at" INTEGER,
  "token_type" TEXT,
  "scope" TEXT,
  "id_token" TEXT,
  "session_state" TEXT,
  CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "sessionToken" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VerificationToken" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "ResearchRequest" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "fullName" TEXT NOT NULL,
  "workEmail" TEXT NOT NULL,
  "company" TEXT NOT NULL,
  "jobTitle" TEXT NOT NULL,
  "researchInterest" TEXT NOT NULL,
  "intendedUse" TEXT NOT NULL,
  "paperSlug" TEXT,
  "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
  "reviewNote" TEXT,
  "reviewerId" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ResearchRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResearchPaper" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "abstract" TEXT NOT NULL,
  "authors" TEXT NOT NULL,
  "publicationYear" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "pdfUrl" TEXT,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ResearchPaper_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "metadata" JSONB,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResearchGrant" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "paperSlug" TEXT NOT NULL,
  "grantedById" TEXT NOT NULL,
  "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revokedAt" TIMESTAMP(3),
  CONSTRAINT "ResearchGrant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrganizationDomain" (
  "id" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "organizationName" TEXT NOT NULL,
  "type" "DomainType" NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "addedById" TEXT,
  "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationDomain_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResearchEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "paperSlug" TEXT,
  "eventType" "ResearchEventType" NOT NULL,
  "ipHash" TEXT,
  "userAgent" TEXT,
  "metadata" JSONB,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResearchEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResearchViewSession" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "paperSlug" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  "totalActiveSeconds" INTEGER NOT NULL DEFAULT 0,
  "furthestPage" INTEGER NOT NULL DEFAULT 1,
  "totalPages" INTEGER NOT NULL,
  "completionPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "ipHash" TEXT,
  "countryCode" TEXT,
  "userAgent" TEXT,
  CONSTRAINT "ResearchViewSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResearchPageActivity" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "pageNumber" INTEGER,
  "activityType" "PageActivityType" NOT NULL,
  "durationSeconds" INTEGER,
  "metadata" JSONB,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResearchPageActivity_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "Account_userId_idx" ON "Account"("userId");
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");
CREATE INDEX "ResearchRequest_status_createdAt_idx" ON "ResearchRequest"("status", "createdAt");
CREATE INDEX "ResearchRequest_userId_status_idx" ON "ResearchRequest"("userId", "status");
CREATE INDEX "ResearchRequest_paperSlug_idx" ON "ResearchRequest"("paperSlug");
CREATE UNIQUE INDEX "ResearchRequest_one_pending_per_user_idx" ON "ResearchRequest"("userId") WHERE "status" = 'PENDING';
CREATE UNIQUE INDEX "ResearchRequest_one_pending_per_email_paper_idx" ON "ResearchRequest"(LOWER("workEmail"), COALESCE("paperSlug", '')) WHERE "status" = 'PENDING';
CREATE UNIQUE INDEX "ResearchPaper_slug_key" ON "ResearchPaper"("slug");
CREATE INDEX "ResearchPaper_isPublished_publicationYear_idx" ON "ResearchPaper"("isPublished", "publicationYear");
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
CREATE UNIQUE INDEX "ResearchGrant_userId_paperSlug_key" ON "ResearchGrant"("userId", "paperSlug");
CREATE INDEX "ResearchGrant_paperSlug_revokedAt_idx" ON "ResearchGrant"("paperSlug", "revokedAt");
CREATE INDEX "ResearchGrant_grantedById_idx" ON "ResearchGrant"("grantedById");
CREATE UNIQUE INDEX "OrganizationDomain_domain_key" ON "OrganizationDomain"("domain");
CREATE INDEX "OrganizationDomain_isActive_type_idx" ON "OrganizationDomain"("isActive", "type");
CREATE INDEX "ResearchEvent_paperSlug_eventType_occurredAt_idx" ON "ResearchEvent"("paperSlug", "eventType", "occurredAt");
CREATE INDEX "ResearchEvent_userId_occurredAt_idx" ON "ResearchEvent"("userId", "occurredAt");
CREATE INDEX "ResearchEvent_eventType_occurredAt_idx" ON "ResearchEvent"("eventType", "occurredAt");
CREATE INDEX "ResearchViewSession_paperSlug_startedAt_idx" ON "ResearchViewSession"("paperSlug", "startedAt");
CREATE INDEX "ResearchViewSession_userId_startedAt_idx" ON "ResearchViewSession"("userId", "startedAt");
CREATE INDEX "ResearchPageActivity_sessionId_occurredAt_idx" ON "ResearchPageActivity"("sessionId", "occurredAt");
CREATE INDEX "ResearchPageActivity_activityType_occurredAt_idx" ON "ResearchPageActivity"("activityType", "occurredAt");
CREATE INDEX "ResearchPageActivity_pageNumber_occurredAt_idx" ON "ResearchPageActivity"("pageNumber", "occurredAt");

ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResearchRequest" ADD CONSTRAINT "ResearchRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ResearchRequest" ADD CONSTRAINT "ResearchRequest_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ResearchGrant" ADD CONSTRAINT "ResearchGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResearchGrant" ADD CONSTRAINT "ResearchGrant_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrganizationDomain" ADD CONSTRAINT "OrganizationDomain_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ResearchEvent" ADD CONSTRAINT "ResearchEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ResearchViewSession" ADD CONSTRAINT "ResearchViewSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResearchPageActivity" ADD CONSTRAINT "ResearchPageActivity_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ResearchViewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
