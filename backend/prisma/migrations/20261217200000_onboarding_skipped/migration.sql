-- AlterTable
ALTER TABLE "users" ADD COLUMN "onboarding_skipped_at" TIMESTAMPTZ(3);

-- Quem pulou antes desta migração ficou marcado como "concluído" sem respostas.
-- Passa a contar como "pulou", para poder fazer o onboarding depois.
UPDATE "users"
SET "onboarding_skipped_at" = "onboarding_completed_at",
    "onboarding_completed_at" = NULL
WHERE "onboarding_completed_at" IS NOT NULL
  AND "onboarding_answers" IS NULL;
