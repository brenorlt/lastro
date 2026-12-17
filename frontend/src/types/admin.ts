import type { UserRole } from "./auth";

export type SubscriptionStatus = "TRIALING" | "ACTIVE" | "FREE" | "BLOCKED" | "CANCELLED";
export type BillingPaymentMethod = "PIX" | "BOLETO" | "CARD";
export type BillingPaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";

export interface AdminPayment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  method: BillingPaymentMethod;
  status: BillingPaymentStatus;
  amount: string;
  createdAt: string;
  paidAt: string | null;
}

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string;
  currentPeriodEnd: string | null;
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserListItem {
  phone: string | null;
  payments: AdminPayment[];
}

export interface SignupsByDay {
  date: string;
  count: number;
}

export interface AdminOverview {
  totalUsers: number;
  trialingCount: number;
  activeCount: number;
  /** Opcional até o backend com o plano Grátis estar no ar. */
  freeCount?: number;
  blockedCount: number;
  cancelledCount: number;
  mrrEstimate: string;
  pendingPayments: number;
  signupsByDay: SignupsByDay[];
  recentPayments: AdminPayment[];
}

export const PAYMENT_METHOD_LABEL: Record<BillingPaymentMethod, string> = {
  PIX: "Pix",
  BOLETO: "Boleto",
  CARD: "Cartão",
};

// ───────────────────────── Funil ─────────────────────────

export type FunnelWindow = 7 | 30 | 90;
export type FunnelVisitStep = "landing_view" | "signup_view" | "signup_start";
export type FunnelUserStep =
  | "signed_up"
  | "onboarding"
  | "first_transaction"
  | "first_import"
  | "returned"
  | "checkout"
  | "paid";

export interface FunnelStep {
  key: FunnelVisitStep | FunnelUserStep;
  count: number;
  /** visits: eventos anônimos da janela · users: contas criadas na janela. */
  basis: "visits" | "users";
}

export interface FunnelSource {
  source: string;
  visits: number;
  signups: number;
}

export interface FunnelUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  reached: FunnelUserStep;
  next: FunnelUserStep | null;
  done: FunnelUserStep[];
}

export interface AdminFunnel {
  days: number;
  since: string;
  visitsTrackedSince: string | null;
  steps: FunnelStep[];
  sources: FunnelSource[];
  users: FunnelUser[];
}

export const FUNNEL_USER_STEPS: FunnelUserStep[] = [
  "signed_up",
  "onboarding",
  "first_transaction",
  "first_import",
  "returned",
  "checkout",
  "paid",
];

export const FUNNEL_STEP_LABEL: Record<FunnelVisitStep | FunnelUserStep, string> = {
  landing_view: "Visitou a landing",
  signup_view: "Abriu o cadastro",
  signup_start: "Começou a preencher",
  signed_up: "Criou a conta",
  onboarding: "Concluiu o onboarding",
  first_transaction: "Primeiro lançamento",
  first_import: "Importou um extrato",
  returned: "Voltou em outro dia",
  checkout: "Abriu o pagamento",
  paid: "Assinou",
};
