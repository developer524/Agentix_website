-- Allow visitors to submit an access request before creating an authenticated account.
ALTER TABLE "ResearchRequest" ALTER COLUMN "userId" DROP NOT NULL;
