/** CANCELLED é legado: a interface trata igual a FREE. */
export type BillingStatusValue = "TRIALING" | "ACTIVE" | "FREE" | "BLOCKED" | "CANCELLED";

/** Plano pago do período em vigor (null em teste, no Grátis ou em acesso dado pelo admin). */
export type BillingPlan = "MONTHLY" | "ANNUAL";

export interface FreeLimits {
  accounts: number;
  cards: number;
  importsPerMonth: number;
  goals: number;
}

export interface BillingStatus {
  status: BillingStatusValue;
  /** Opcional: sessões abertas antes do deploy do backend ainda não trazem os campos novos. */
  plan?: BillingPlan | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasRecurringSubscription: boolean;
  planPrice: string;
  annualPrice?: string;
  freeLimits?: FreeLimits;
  /** Pode ganhar 7 dias extras de teste (deixou o teste vencer sem assinar; uma vez por conta). */
  trialExtensionAvailable?: boolean;
}

export interface PixCheckout {
  id: string;
  brCode: string;
  brCodeBase64: string;
  expiresAt: string;
}

export interface BoletoCheckout {
  id: string;
  barCode: string;
  url: string;
  brCode: string;
  brCodeBase64: string;
  expiresAt: string;
}

export interface HostedCheckout {
  url: string;
}
