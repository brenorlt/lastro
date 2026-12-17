-- CreateEnum
CREATE TYPE "funnel_event_name" AS ENUM ('LANDING_VIEW', 'SIGNUP_VIEW', 'SIGNUP_START', 'SIGNUP');

-- CreateTable
CREATE TABLE "funnel_events" (
    "id" UUID NOT NULL,
    "name" "funnel_event_name" NOT NULL,
    "source" VARCHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "funnel_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "funnel_events_created_at_name_idx" ON "funnel_events"("created_at", "name");
