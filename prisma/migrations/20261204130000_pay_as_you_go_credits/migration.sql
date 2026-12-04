-- AlterEnum
ALTER TYPE "Plan" ADD VALUE 'PAY_AS_YOU_GO';

-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "eventCredits" INTEGER NOT NULL DEFAULT 0;
