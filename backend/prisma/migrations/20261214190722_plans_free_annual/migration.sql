-- Planos Grátis, Mensal e Anual.
-- CreateEnum
CREATE TYPE "billing_plan" AS ENUM ('MONTHLY', 'ANNUAL');

-- AlterEnum
ALTER TYPE "subscription_status" ADD VALUE 'FREE';

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "plan" "billing_plan" NOT NULL DEFAULT 'MONTHLY';

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN     "plan" "billing_plan";

-- CreateTable
CREATE TABLE "import_batches" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "account_id" UUID,
    "credit_card_id" UUID,
    "created" INTEGER NOT NULL,
    "skipped" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_batches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "import_batches_user_id_created_at_idx" ON "import_batches"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "import_batches" ADD CONSTRAINT "import_batches_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
