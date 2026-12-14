import { describe, expect, it, jest } from '@jest/globals';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_REQUIRES_PAID_KEY } from '../common/decorators/requires-paid.decorator.js';
import { IS_SKIP_BILLING_KEY } from '../common/decorators/skip-billing.decorator.js';
import { AppException } from '../common/errors/app.exception.js';
import type { PrismaService } from '../database/prisma.service.js';
import { SubscriptionGuard } from './subscription.guard.js';

type Status = 'TRIALING' | 'ACTIVE' | 'FREE' | 'BLOCKED' | 'CANCELLED';

function setup(opts: {
  status: Status | null;
  requiresPaid?: boolean;
  skip?: boolean;
  user?: boolean;
}) {
  const handler = () => undefined;
  class Ctrl {}
  if (opts.requiresPaid) Reflect.defineMetadata(IS_REQUIRES_PAID_KEY, true, Ctrl);
  if (opts.skip) Reflect.defineMetadata(IS_SKIP_BILLING_KEY, true, handler);

  const findUnique = jest.fn(() => Promise.resolve(opts.status ? { status: opts.status } : null));
  const prisma = { subscription: { findUnique } } as unknown as PrismaService;
  const guard = new SubscriptionGuard(new Reflector(), prisma);
  const context = {
    getHandler: () => handler,
    getClass: () => Ctrl,
    switchToHttp: () => ({
      getRequest: () => (opts.user === false ? {} : { user: { id: 'u1' } }),
    }),
  } as unknown as ExecutionContext;
  return { guard, context, findUnique };
}

async function codeOf(promise: Promise<boolean>): Promise<string | boolean> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof AppException) return error.code;
    throw error;
  }
}

describe('SubscriptionGuard', () => {
  it('rota comum: Grátis passa; BLOCKED barra com SUBSCRIPTION_REQUIRED', async () => {
    for (const status of ['TRIALING', 'ACTIVE', 'FREE', 'CANCELLED'] as const) {
      const { guard, context } = setup({ status });
      expect(await codeOf(guard.canActivate(context))).toBe(true);
    }
    const { guard, context } = setup({ status: 'BLOCKED' });
    expect(await codeOf(guard.canActivate(context))).toBe('SUBSCRIPTION_REQUIRED');
  });

  it('@RequiresPaid: teste e ativo passam; Grátis e cancelado recebem PLAN_REQUIRED', async () => {
    for (const status of ['TRIALING', 'ACTIVE'] as const) {
      const { guard, context } = setup({ status, requiresPaid: true });
      expect(await codeOf(guard.canActivate(context))).toBe(true);
    }
    for (const status of ['FREE', 'CANCELLED'] as const) {
      const { guard, context } = setup({ status, requiresPaid: true });
      expect(await codeOf(guard.canActivate(context))).toBe('PLAN_REQUIRED');
    }
  });

  it('BLOCKED tem precedência sobre PLAN_REQUIRED', async () => {
    const { guard, context } = setup({ status: 'BLOCKED', requiresPaid: true });
    expect(await codeOf(guard.canActivate(context))).toBe('SUBSCRIPTION_REQUIRED');
  });

  it('@SkipBilling e rotas públicas (sem usuário) nem consultam o banco', async () => {
    const skipped = setup({ status: 'BLOCKED', requiresPaid: true, skip: true });
    expect(await codeOf(skipped.guard.canActivate(skipped.context))).toBe(true);
    expect(skipped.findUnique).not.toHaveBeenCalled();

    const anonymous = setup({ status: 'FREE', requiresPaid: true, user: false });
    expect(await codeOf(anonymous.guard.canActivate(anonymous.context))).toBe(true);
    expect(anonymous.findUnique).not.toHaveBeenCalled();
  });
});
