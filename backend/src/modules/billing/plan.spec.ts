import { describe, expect, it } from '@jest/globals';
import {
  canExtendTrial,
  externalIdFor,
  hasPaidAccess,
  mrrCents,
  nextPeriodEnd,
  parseExternalId,
  planFromAmount,
} from './plan.js';

const PRICES = { monthlyCents: 2500, annualCents: 17500 };
const USER = '0b0c7a3e-6a55-4a8e-9a39-2f1f6b1d1e11';

describe('hasPaidAccess', () => {
  it('teste e assinatura ativa têm acesso completo; Grátis, cancelado e bloqueado não', () => {
    expect(hasPaidAccess('TRIALING')).toBe(true);
    expect(hasPaidAccess('ACTIVE')).toBe(true);
    expect(hasPaidAccess('FREE')).toBe(false);
    expect(hasPaidAccess('CANCELLED')).toBe(false);
    expect(hasPaidAccess('BLOCKED')).toBe(false);
    expect(hasPaidAccess(null)).toBe(false);
  });
});

describe('nextPeriodEnd', () => {
  const now = new Date('2026-12-14T12:00:00Z');

  it('mensal soma 30 dias a partir de agora', () => {
    expect(nextPeriodEnd(null, now, 'MONTHLY').toISOString()).toBe('2027-01-13T12:00:00.000Z');
  });

  it('anual soma 12 meses de calendário', () => {
    expect(nextPeriodEnd(null, now, 'ANNUAL').toISOString()).toBe('2027-12-14T12:00:00.000Z');
  });

  it('soma ao período em vigor quando ainda vale (pagamento antecipado)', () => {
    const current = new Date('2027-01-01T00:00:00Z');
    expect(nextPeriodEnd(current, now, 'ANNUAL').toISOString()).toBe('2028-01-01T00:00:00.000Z');
    expect(nextPeriodEnd(current, now, 'MONTHLY').toISOString()).toBe('2027-01-31T00:00:00.000Z');
  });

  it('ignora período já vencido', () => {
    const past = new Date('2026-01-01T00:00:00Z');
    expect(nextPeriodEnd(past, now, 'ANNUAL').toISOString()).toBe('2027-12-14T12:00:00.000Z');
  });

  it('29 de fevereiro + 12 meses cai no último dia de fevereiro', () => {
    const leap = new Date('2028-02-29T10:00:00Z');
    expect(nextPeriodEnd(null, leap, 'ANNUAL').toISOString()).toBe('2029-02-28T10:00:00.000Z');
  });
});

describe('externalId', () => {
  it('mensal é só o userId (compatível com cobranças antigas); anual leva sufixo', () => {
    expect(externalIdFor(USER, 'MONTHLY')).toBe(USER);
    expect(externalIdFor(USER, 'ANNUAL')).toBe(`${USER}:annual`);
  });

  it('faz o caminho de volta', () => {
    expect(parseExternalId(USER)).toEqual({ userId: USER, plan: 'MONTHLY' });
    expect(parseExternalId(`${USER}:annual`)).toEqual({ userId: USER, plan: 'ANNUAL' });
    expect(parseExternalId(null)).toBeNull();
    expect(parseExternalId('')).toBeNull();
  });
});

describe('planFromAmount', () => {
  it('escolhe o preço mais próximo', () => {
    expect(planFromAmount(17500, PRICES)).toBe('ANNUAL');
    expect(planFromAmount(2500, PRICES)).toBe('MONTHLY');
    // Preço antigo depois de um reajuste continua reconhecido.
    expect(planFromAmount(15000, PRICES)).toBe('ANNUAL');
    expect(planFromAmount(1990, PRICES)).toBe('MONTHLY');
  });
});

describe('mrrCents', () => {
  it('mensal entra cheio e anual entra como 1/12; sem plano conta como mensal', () => {
    expect(
      mrrCents(
        [
          { plan: 'MONTHLY', count: 4 },
          { plan: 'ANNUAL', count: 12 },
          { plan: null, count: 1 },
        ],
        PRICES,
      ),
    ).toBe(4 * 2500 + 17500 + 2500);
  });

  it('sem ativos, zero', () => {
    expect(mrrCents([], PRICES)).toBe(0);
  });
});

describe('canExtendTrial', () => {
  const now = new Date('2026-12-17T12:00:00Z');
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  const base = {
    status: 'FREE' as const,
    trialEndsAt: daysAgo(4),
    trialExtendedAt: null,
    currentPeriodEnd: null,
  };

  it('libera para quem deixou o teste vencer há 3+ dias e nunca pagou', () => {
    expect(canExtendTrial(base, false, now)).toBe(true);
    expect(canExtendTrial({ ...base, trialEndsAt: daysAgo(2) }, false, now)).toBe(false);
  });

  it('uma vez por conta, e nunca para quem pagou ou não está no Grátis', () => {
    expect(canExtendTrial({ ...base, trialExtendedAt: daysAgo(1) }, false, now)).toBe(false);
    expect(canExtendTrial(base, true, now)).toBe(false);
    expect(canExtendTrial({ ...base, currentPeriodEnd: daysAgo(10) }, false, now)).toBe(false);
    expect(canExtendTrial({ ...base, status: 'TRIALING' }, false, now)).toBe(false);
    expect(canExtendTrial({ ...base, status: 'BLOCKED' }, false, now)).toBe(false);
  });
});
