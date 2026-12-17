import type { BillingPlan, SubscriptionStatus } from '../../generated/prisma/client.js';

/**
 * Regras puras dos planos Grátis, Mensal e Anual (sem Prisma, fáceis de testar).
 *
 * - Teste (TRIALING) e assinatura paga (ACTIVE) têm acesso completo.
 * - FREE (e o legado CANCELLED) usam o plano Grátis: limites por contagem e sem as rotas
 *   marcadas com @RequiresPaid().
 * - BLOCKED (fraude ou estorno) é barrado em tudo pelo SubscriptionGuard.
 */

/** Limites do plano Grátis. Itens arquivados contam (arquivar não libera vaga); excluídos, não. */
export const FREE_LIMITS = {
  accounts: 2,
  cards: 1,
  goals: 1,
  importsPerMonth: 1,
} as const;

export type FreeLimitKey = keyof typeof FREE_LIMITS;

export function hasPaidAccess(status: SubscriptionStatus | null | undefined): boolean {
  return status === 'TRIALING' || status === 'ACTIVE';
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Dias extras de teste para quem deixou o trial vencer sem assinar (uma vez por conta). */
export const TRIAL_EXTENSION_DAYS = 7;
/** A extensão fica disponível a partir deste tanto de dias depois do fim do teste. */
export const TRIAL_EXTENSION_AFTER_DAYS = 3;

/**
 * Pode ganhar os dias extras? Só quem está no Grátis por ter deixado o teste vencer: nunca
 * pagou, nunca estendeu, e o teste acabou há pelo menos TRIAL_EXTENSION_AFTER_DAYS dias
 * (para não competir com a assinatura no momento em que o teste vence).
 */
export function canExtendTrial(
  subscription: {
    status: SubscriptionStatus;
    trialEndsAt: Date;
    trialExtendedAt: Date | null;
    currentPeriodEnd: Date | null;
  },
  hasPaid: boolean,
  now: Date,
): boolean {
  return (
    subscription.status === 'FREE' &&
    !hasPaid &&
    subscription.currentPeriodEnd === null &&
    subscription.trialExtendedAt === null &&
    now.getTime() - subscription.trialEndsAt.getTime() >= TRIAL_EXTENSION_AFTER_DAYS * DAY_MS
  );
}

const MONTHLY_CYCLE_DAYS = 30;
const ANNUAL_CYCLE_MONTHS = 12;

/** Fim do novo período pago: soma ao período em vigor (se ainda valer) ou a partir de agora. */
export function nextPeriodEnd(currentPeriodEnd: Date | null, now: Date, plan: BillingPlan): Date {
  const base =
    currentPeriodEnd && currentPeriodEnd.getTime() > now.getTime() ? currentPeriodEnd : now;
  if (plan === 'ANNUAL') {
    const end = new Date(base.getTime());
    const day = end.getUTCDate();
    end.setUTCMonth(end.getUTCMonth() + ANNUAL_CYCLE_MONTHS);
    // 29/02 + 12 meses vira 01/03: volta para o último dia de fevereiro.
    if (end.getUTCDate() !== day) end.setUTCDate(0);
    return end;
  }
  return new Date(base.getTime() + MONTHLY_CYCLE_DAYS * DAY_MS);
}

/**
 * O `externalId` das cobranças é a chave de idempotência da AbacatePay (mesmo externalId com
 * cobrança válida devolve a mesma cobrança). Por isso o anual leva um sufixo: trocar de plano
 * gera outra cobrança. O mensal continua só com o userId, compatível com cobranças antigas.
 */
const ANNUAL_SUFFIX = ':annual';

export function externalIdFor(userId: string, plan: BillingPlan): string {
  return plan === 'ANNUAL' ? `${userId}${ANNUAL_SUFFIX}` : userId;
}

export function parseExternalId(
  externalId: string | null | undefined,
): { userId: string; plan: BillingPlan } | null {
  if (!externalId) return null;
  if (externalId.endsWith(ANNUAL_SUFFIX)) {
    return { userId: externalId.slice(0, -ANNUAL_SUFFIX.length), plan: 'ANNUAL' };
  }
  return { userId: externalId, plan: 'MONTHLY' };
}

/** Último recurso quando o evento não diz o plano: o preço mais próximo do valor cobrado. */
export function planFromAmount(
  amountCents: number,
  prices: { monthlyCents: number; annualCents: number },
): BillingPlan {
  const toAnnual = Math.abs(amountCents - prices.annualCents);
  const toMonthly = Math.abs(amountCents - prices.monthlyCents);
  return toAnnual < toMonthly ? 'ANNUAL' : 'MONTHLY';
}

/** MRR em centavos: só assinaturas ACTIVE; o anual entra como 1/12 do preço. */
export function mrrCents(
  active: { plan: BillingPlan | null; count: number }[],
  prices: { monthlyCents: number; annualCents: number },
): number {
  return active.reduce((sum, { plan, count }) => {
    const perMonth = plan === 'ANNUAL' ? prices.annualCents / 12 : prices.monthlyCents;
    return sum + perMonth * count;
  }, 0);
}
