import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_REQUIRES_PAID_KEY } from '../common/decorators/requires-paid.decorator.js';
import { IS_SKIP_BILLING_KEY } from '../common/decorators/skip-billing.decorator.js';
import { AppException } from '../common/errors/app.exception.js';
import { ErrorCode } from '../common/errors/error-codes.js';
import type { AppRequest } from '../common/types/http.js';
import { PrismaService } from '../database/prisma.service.js';
import { hasPaidAccess } from '../modules/billing/plan.js';

/**
 * Guard global de cobrança. Roda depois do JwtAuthGuard — precisa de `request.user` já
 * preenchido. Rotas com @Public() não têm `request.user` e passam direto; rotas com
 * @SkipBilling() ficam sempre acessíveis (perfil, cobrança).
 *
 * - `BLOCKED` (fraude ou estorno): 402 SUBSCRIPTION_REQUIRED em tudo.
 * - Plano Grátis (`FREE`/`CANCELLED`): 403 PLAN_REQUIRED nas rotas com @RequiresPaid().
 *   Os limites por contagem do Grátis ficam nos services (PlanLimitsService).
 */
@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const skip = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_SKIP_BILLING_KEY,
      targets,
    );
    if (skip) return true;

    const request = context.switchToHttp().getRequest<AppRequest>();
    if (!request.user) return true;

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: request.user.id },
      select: { status: true },
    });
    if (subscription?.status === 'BLOCKED') {
      throw new AppException(ErrorCode.SUBSCRIPTION_REQUIRED);
    }

    const requiresPaid = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_REQUIRES_PAID_KEY,
      targets,
    );
    if (requiresPaid && subscription && !hasPaidAccess(subscription.status)) {
      throw new AppException(ErrorCode.PLAN_REQUIRED);
    }
    return true;
  }
}
