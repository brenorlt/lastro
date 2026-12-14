import { describe, expect, it, jest } from '@jest/globals';
import { AppException } from '../../common/errors/app.exception.js';
import type { PrismaService } from '../../database/prisma.service.js';
import { PlanLimitsService } from './plan-limits.service.js';

function setup(
  status: string,
  counts: { accounts?: number; cards?: number; goals?: number; imports?: number },
) {
  const importCount = jest.fn((_args: unknown) => Promise.resolve(counts.imports ?? 0));
  const prisma = {
    subscription: { findUnique: jest.fn(() => Promise.resolve({ status })) },
    account: { count: jest.fn(() => Promise.resolve(counts.accounts ?? 0)) },
    creditCard: { count: jest.fn(() => Promise.resolve(counts.cards ?? 0)) },
    goal: { count: jest.fn(() => Promise.resolve(counts.goals ?? 0)) },
    importBatch: { count: importCount },
  } as unknown as PrismaService;
  return { service: new PlanLimitsService(prisma), prisma, importCount };
}

async function errorOf(promise: Promise<void>) {
  try {
    await promise;
    return null;
  } catch (error) {
    if (error instanceof AppException) return error;
    throw error;
  }
}

describe('PlanLimitsService', () => {
  it('no Grátis, barra a partir do limite com PLAN_LIMIT e o campo do recurso', async () => {
    const { service } = setup('FREE', { accounts: 2, cards: 1, goals: 1, imports: 1 });
    const cases = [
      ['accounts', 'accounts'],
      ['cards', 'cards'],
      ['goals', 'goals'],
      ['importsPerMonth', 'imports'],
    ] as const;
    for (const [key, field] of cases) {
      const error = await errorOf(service.assertCanCreate('u1', key));
      expect(error?.code).toBe('PLAN_LIMIT');
      expect(error?.details?.[0]?.field).toBe(field);
    }
  });

  it('no Grátis, abaixo do limite passa', async () => {
    const { service } = setup('FREE', { accounts: 1, cards: 0, goals: 0, imports: 0 });
    expect(await errorOf(service.assertCanCreate('u1', 'accounts'))).toBeNull();
    expect(await errorOf(service.assertCanCreate('u1', 'cards'))).toBeNull();
    expect(await errorOf(service.assertCanCreate('u1', 'goals'))).toBeNull();
    expect(await errorOf(service.assertCanCreate('u1', 'importsPerMonth'))).toBeNull();
  });

  it('no teste e no plano pago não conta nada', async () => {
    for (const status of ['TRIALING', 'ACTIVE']) {
      const { service, prisma } = setup(status, { accounts: 99 });
      expect(await errorOf(service.assertCanCreate('u1', 'accounts'))).toBeNull();
      expect(prisma.account.count).not.toHaveBeenCalled();
    }
  });

  it('importações contam só a partir do dia 1 do mês corrente', async () => {
    const { service, importCount } = setup('FREE', { imports: 0 });
    await service.assertCanCreate('u1', 'importsPerMonth', new Date('2026-12-14T15:00:00Z'));
    expect(importCount).toHaveBeenCalledWith({
      where: { userId: 'u1', createdAt: { gte: new Date('2026-12-01T00:00:00.000Z') } },
    });
  });
});
