import type { BillingStatus } from "./billing";

export type ThemePreference = "SYSTEM" | "LIGHT" | "DARK";

export interface NotificationPrefs {
  channels: { inApp: boolean; email: boolean };
  billsDue: boolean;
  invoiceDue: boolean;
  budgetAlerts: boolean;
  goalReminders: boolean;
  emergencyFund: boolean;
  newTransactions: boolean;
  recurring: boolean;
  weeklySummary: boolean;
  productTips: boolean;
}

export type Currency = "BRL" | "USD" | "EUR";
export type Locale = "pt-BR" | "en-US";

export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  avatarUrl: string | null;
  phone: string | null;
  currency: Currency;
  locale: Locale;
  timezone: string;
  theme: ThemePreference;
  onboardingCompleted: boolean;
  /** Pulou o onboarding e ainda não o fez; pode fazê-lo quando quiser. */
  onboardingSkipped: boolean;
  notificationPrefs: NotificationPrefs;
  role: UserRole;
  createdAt: string;
}

export interface AuthPayload {
  accessToken: string;
  /** Segundos até expirar. */
  expiresIn: number;
  user: User;
  /** Assinatura no momento do login/renovação (null se o servidor não conseguiu ler). */
  billing?: BillingStatus | null;
}

export interface ActiveSession {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastUsedAt: string | null;
  current: boolean;
}
