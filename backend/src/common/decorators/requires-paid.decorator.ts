import { SetMetadata } from '@nestjs/common';

export const IS_REQUIRES_PAID_KEY = 'isRequiresPaid';

/**
 * Rota (ou controller) exclusiva do plano pago: no plano Grátis o SubscriptionGuard
 * responde 403 PLAN_REQUIRED. Teste e assinatura ativa passam.
 */
export const RequiresPaid = () => SetMetadata(IS_REQUIRES_PAID_KEY, true);
