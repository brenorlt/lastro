import { ANNUAL_PRICE, FREE_LIMITS, MONTHLY_PRICE } from "@/features/marketing/data";
import type { BillingPlan, BillingStatus, BillingStatusValue, FreeLimits } from "@/types/billing";

/** Com acesso a tudo: teste em andamento ou período pago em vigor. */
export function hasFullAccess(status: BillingStatusValue | undefined): boolean {
  return status === "TRIALING" || status === "ACTIVE";
}

/** Plano Grátis. CANCELLED é legado e conta como Grátis na interface. */
export function isFreePlan(status: BillingStatusValue | undefined): boolean {
  return status === "FREE" || status === "CANCELLED";
}

/** Valor do plano para o GA4 (`plan` em begin_checkout e purchase). */
export function analyticsPlan(plan: BillingPlan): "monthly" | "annual" {
  return plan === "ANNUAL" ? "annual" : "monthly";
}

function toNumber(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return value !== undefined && Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Preços vindos da API, com as constantes da landing de reserva (sessões antigas sem annualPrice). */
export function planPrices(status: Pick<BillingStatus, "planPrice" | "annualPrice"> | undefined) {
  const monthly = toNumber(status?.planPrice, MONTHLY_PRICE);
  const annual = toNumber(status?.annualPrice, ANNUAL_PRICE);
  return {
    monthly,
    annual,
    annualPerMonth: annual / 12,
    savingsPercent: Math.round((1 - annual / (monthly * 12)) * 100),
  };
}

export function freeLimits(status: Pick<BillingStatus, "freeLimits"> | undefined): FreeLimits {
  return status?.freeLimits ?? FREE_LIMITS;
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
}

export const PLAN_NAME: Record<BillingPlan, string> = { MONTHLY: "Mensal", ANNUAL: "Anual" };
