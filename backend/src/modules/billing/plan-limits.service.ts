import { Injectable } from '@nestjs/common';
import { AppException } from '../../common/errors/app.exception.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { PrismaService } from '../../database/prisma.service.js';
import { FREE_LIMITS, type FreeLimitKey, hasPaidAccess } from './plan.js';

const LIMIT_MESSAGES: Record<FreeLimitKey, (limit: number) => string> = {
  accounts: (n) => `O plano Grátis permite até ${n} contas`,
  cards: (n) => `O plano Grátis permite ${n} cartão`,
  goals: (n) => `O plano Grátis permite ${n} meta`,
  importsPerMonth: (n) => `O plano Grátis permite ${n} importação de extrato por mês`,
};

/** Campo do `details` do erro PLAN_LIMIT, lido pelo frontend. */
const LIMIT_FIELDS: Record<FreeLimitKey, string> = {
  accounts: 'accounts',
  cards: 'cards',
  goals: 'goals',
  importsPerMonth: 'imports',
};

/**
 * Limites por contagem do plano Grátis. Quem está no teste ou no plano pago passa direto;
 * no Grátis, criar além do limite lança 403 PLAN_LIMIT. O que já existe (de quando a pessoa
 * estava no teste ou pagava) continua lá e utilizável — o limite só barra criar mais.
 */
@Injectable()
export class PlanLimitsService {
  constructor(private readonly prisma: PrismaService) {}

  async isPaid(userId: string): Promise<boolean> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      select: { status: true },
    });
    // Sem assinatura (não acontece com cadastro normal): sem limite, como no SubscriptionGuard.
    return !subscription || hasPaidAccess(subscription.status);
  }

  /** Lança PLAN_LIMIT se a pessoa está no Grátis e já usou a cota de `key`. */
  async assertCanCreate(userId: string, key: FreeLimitKey, now: Date = new Date()): Promise<void> {
    if (await this.isPaid(userId)) return;
    const used = await this.countUsage(userId, key, now);
    const limit = FREE_LIMITS[key];
    if (used >= limit) {
      throw new AppException(ErrorCode.PLAN_LIMIT, {
        details: [{ field: LIMIT_FIELDS[key], message: LIMIT_MESSAGES[key](limit) }],
      });
    }
  }

  private countUsage(userId: string, key: FreeLimitKey, now: Date): Promise<number> {
    switch (key) {
      case 'accounts':
        return this.prisma.account.count({ where: { userId, deletedAt: null } });
      case 'cards':
        return this.prisma.creditCard.count({ where: { userId, deletedAt: null } });
      case 'goals':
        return this.prisma.goal.count({ where: { userId, deletedAt: null } });
      case 'importsPerMonth':
        return this.prisma.importBatch.count({
          where: { userId, createdAt: { gte: startOfMonthUtc(now) } },
        });
    }
  }
}

/** Mês calendário em UTC — no Brasil, a virada acontece às 21h do último dia. */
function startOfMonthUtc(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}
