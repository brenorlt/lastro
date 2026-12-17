-- CreateEnum
CREATE TYPE "lifecycle_email_kind" AS ENUM ('TRIAL_IMPORT_NUDGE', 'TRIAL_CONNECTOR', 'TRIAL_LAST_DAY', 'PAYMENT_PENDING_FIRST', 'PAYMENT_PENDING_SECOND');

-- CreateTable
CREATE TABLE "lifecycle_emails" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "kind" "lifecycle_email_kind" NOT NULL,
    "ref_id" VARCHAR(64) NOT NULL DEFAULT '',
    "sent_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lifecycle_emails_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "lifecycle_emails_user_id_kind_ref_id_key" ON "lifecycle_emails"("user_id", "kind", "ref_id");

-- CreateIndex
CREATE INDEX "lifecycle_emails_user_id_sent_at_idx" ON "lifecycle_emails"("user_id", "sent_at");

-- AddForeignKey
ALTER TABLE "lifecycle_emails" ADD CONSTRAINT "lifecycle_emails_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
