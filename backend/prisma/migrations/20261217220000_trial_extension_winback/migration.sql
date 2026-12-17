-- AlterEnum
ALTER TYPE "lifecycle_email_kind" ADD VALUE 'WINBACK_EXTEND';
ALTER TYPE "lifecycle_email_kind" ADD VALUE 'WINBACK_PLANS';

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN "trial_extended_at" TIMESTAMPTZ(3);
