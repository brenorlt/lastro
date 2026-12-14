import { create } from "zustand";
import type { ApiError } from "@/services/api-error";

/** Erros da API que pedem o plano pago (o BillingGate abre o convite para assinar). */
export const PLAN_ERROR_CODES = new Set(["PLAN_REQUIRED", "PLAN_LIMIT"]);

export interface PlanError {
  code: "PLAN_REQUIRED" | "PLAN_LIMIT";
  message: string;
  /** No PLAN_LIMIT: qual limite estourou (accounts, cards, goals, imports). */
  field?: string;
}

interface PlanGateState {
  error: PlanError | null;
  show: (error: PlanError) => void;
  dismiss: () => void;
}

export const usePlanGate = create<PlanGateState>()((set) => ({
  error: null,
  show: (error) => set({ error }),
  dismiss: () => set({ error: null }),
}));

export function notifyPlanError(error: ApiError) {
  if (!PLAN_ERROR_CODES.has(error.code)) return;
  usePlanGate.getState().show({
    code: error.code as PlanError["code"],
    message: error.message,
    field: error.fields[0]?.field,
  });
}
