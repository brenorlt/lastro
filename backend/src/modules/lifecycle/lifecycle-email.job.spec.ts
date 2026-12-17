import { describe, expect, it } from '@jest/globals';
import { renderMail } from '../mail/mail.templates.js';
import {
  pickPaymentReminder,
  pickTrialTip,
  pickWinback,
  type PaymentCandidate,
  type TrialCandidate,
  type WinbackCandidate,
} from './lifecycle-email.job.js';

const H = 60 * 60 * 1000;
const D = 24 * H;
const NOW = new Date('2026-12-17T15:00:00Z');
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const ahead = (ms: number) => new Date(NOW.getTime() + ms);

const trial = (over: Partial<TrialCandidate> = {}): TrialCandidate => ({
  createdAt: ago(4 * H),
  trialEndsAt: ahead(7 * D - 4 * H),
  expiryNoticeSentAt: null,
  transactions: 0,
  imports: 0,
  activeConnections: 0,
  sent: [],
  ...over,
});

describe('pickTrialTip', () => {
  it('sem nenhum dado, a partir de 3 h: sugere importar o extrato', () => {
    expect(pickTrialTip(trial({ createdAt: ago(2 * H) }), NOW)).toBeNull();
    expect(pickTrialTip(trial(), NOW)).toBe('TRIAL_IMPORT_NUDGE');
    // Depois de 2 dias, o empurrão para importar já não sai mais.
    expect(pickTrialTip(trial({ createdAt: ago(3 * D) }), NOW)).toBeNull();
  });

  it('quem já lançou ou importou não recebe o empurrão de importar', () => {
    expect(pickTrialTip(trial({ transactions: 3 }), NOW)).toBeNull();
    expect(pickTrialTip(trial({ imports: 1 }), NOW)).toBeNull();
  });

  it('com dados e sem IA conectada, no 2º dia: convite do conector', () => {
    const base = { createdAt: ago(2 * D + H), trialEndsAt: ahead(5 * D), transactions: 5 };
    expect(pickTrialTip(trial(base), NOW)).toBe('TRIAL_CONNECTOR');
    expect(pickTrialTip(trial({ ...base, activeConnections: 1 }), NOW)).toBeNull();
    // Sem dados, o conector não faz sentido ainda.
    expect(pickTrialTip(trial({ ...base, transactions: 0 }), NOW)).toBeNull();
  });

  it('último dia: só depois do aviso "vence em N dias" e com 12 h de folga', () => {
    const base = { createdAt: ago(6 * D + 2 * H), trialEndsAt: ahead(20 * H) };
    expect(pickTrialTip(trial(base), NOW)).toBeNull();
    expect(pickTrialTip(trial({ ...base, expiryNoticeSentAt: ago(6 * H) }), NOW)).toBeNull();
    expect(pickTrialTip(trial({ ...base, expiryNoticeSentAt: ago(2 * D) }), NOW)).toBe(
      'TRIAL_LAST_DAY',
    );
  });

  it('cada dica sai uma vez só, e nunca duas em menos de 20 h', () => {
    expect(
      pickTrialTip(trial({ sent: [{ kind: 'TRIAL_IMPORT_NUDGE', sentAt: ago(30 * H) }] }), NOW),
    ).toBeNull();
    const connector = { createdAt: ago(2 * D + H), trialEndsAt: ahead(5 * D), transactions: 5 };
    expect(
      pickTrialTip(
        trial({ ...connector, sent: [{ kind: 'TRIAL_IMPORT_NUDGE', sentAt: ago(10 * H) }] }),
        NOW,
      ),
    ).toBeNull();
    expect(
      pickTrialTip(
        trial({ ...connector, sent: [{ kind: 'TRIAL_IMPORT_NUDGE', sentAt: ago(21 * H) }] }),
        NOW,
      ),
    ).toBe('TRIAL_CONNECTOR');
  });
});

const winback = (over: Partial<WinbackCandidate> = {}): WinbackCandidate => ({
  trialEndsAt: ago(4 * D),
  trialExtendedAt: null,
  currentPeriodEnd: null,
  hasPaid: false,
  sent: [],
  ...over,
});

describe('pickWinback', () => {
  it('de 3 a 10 dias depois do fim do teste: oferece os 7 dias extras', () => {
    expect(pickWinback(winback({ trialEndsAt: ago(2 * D) }), NOW)).toBeNull();
    expect(pickWinback(winback(), NOW)).toBe('WINBACK_EXTEND');
    expect(pickWinback(winback({ trialEndsAt: ago(11 * D) }), NOW)).toBeNull();
  });

  it('quem já estendeu, já pagou ou teve período pago não recebe a oferta', () => {
    expect(pickWinback(winback({ trialExtendedAt: ago(10 * D) }), NOW)).toBeNull();
    expect(pickWinback(winback({ hasPaid: true }), NOW)).toBeNull();
    expect(pickWinback(winback({ currentPeriodEnd: ago(D) }), NOW)).toBeNull();
  });

  it('de 14 a 30 dias: lembra que os dados continuam lá, uma vez só', () => {
    expect(pickWinback(winback({ trialEndsAt: ago(15 * D) }), NOW)).toBe('WINBACK_PLANS');
    // Mesmo quem já usou os dias extras recebe este (contado do fim do teste estendido).
    expect(
      pickWinback(winback({ trialEndsAt: ago(15 * D), trialExtendedAt: ago(22 * D) }), NOW),
    ).toBe('WINBACK_PLANS');
    expect(
      pickWinback(
        winback({ trialEndsAt: ago(15 * D), sent: [{ kind: 'WINBACK_PLANS', sentAt: ago(D) }] }),
        NOW,
      ),
    ).toBeNull();
    expect(pickWinback(winback({ trialEndsAt: ago(31 * D) }), NOW)).toBeNull();
  });

  it('respeita as 20 h desde o último e-mail de ciclo de vida', () => {
    expect(
      pickWinback(winback({ sent: [{ kind: 'PAYMENT_PENDING_FIRST', sentAt: ago(5 * H) }] }), NOW),
    ).toBeNull();
  });
});

const payment = (over: Partial<PaymentCandidate> = {}): PaymentCandidate => ({
  id: 'pay-1',
  createdAt: ago(2 * H),
  paidAfter: false,
  reminders: [],
  ...over,
});

describe('pickPaymentReminder', () => {
  it('1º lembrete depois de 1 h, 2º depois de 24 h, e para por aí', () => {
    expect(pickPaymentReminder(payment({ createdAt: ago(30 * 60 * 1000) }), NOW)).toBeNull();
    expect(pickPaymentReminder(payment(), NOW)).toBe('PAYMENT_PENDING_FIRST');

    const first = { kind: 'PAYMENT_PENDING_FIRST' as const, refId: 'pay-1', sentAt: ago(23 * H) };
    expect(
      pickPaymentReminder(payment({ createdAt: ago(23 * H), reminders: [first] }), NOW),
    ).toBeNull();
    const firstOld = { ...first, sentAt: ago(21 * H) };
    expect(
      pickPaymentReminder(payment({ createdAt: ago(25 * H), reminders: [firstOld] }), NOW),
    ).toBe('PAYMENT_PENDING_SECOND');
    const second = { kind: 'PAYMENT_PENDING_SECOND' as const, refId: 'pay-1', sentAt: ago(30 * H) };
    expect(
      pickPaymentReminder(payment({ createdAt: ago(3 * D), reminders: [firstOld, second] }), NOW),
    ).toBeNull();
  });

  it('não lembra quem já pagou depois', () => {
    expect(pickPaymentReminder(payment({ paidAfter: true }), NOW)).toBeNull();
  });

  it('várias tentativas de Pix: no máximo 2 lembretes por semana, com 20 h entre eles', () => {
    const r = (refId: string, h: number) => ({
      kind: 'PAYMENT_PENDING_FIRST' as const,
      refId,
      sentAt: ago(h * H),
    });
    expect(
      pickPaymentReminder(payment({ id: 'pay-2', reminders: [r('pay-1', 5)] }), NOW),
    ).toBeNull();
    expect(pickPaymentReminder(payment({ id: 'pay-2', reminders: [r('pay-1', 30)] }), NOW)).toBe(
      'PAYMENT_PENDING_FIRST',
    );
    expect(
      pickPaymentReminder(
        payment({ id: 'pay-3', reminders: [r('pay-1', 60), r('pay-2', 30)] }),
        NOW,
      ),
    ).toBeNull();
  });
});

describe('e-mails novos', () => {
  const appUrl = 'https://lastrofinance.com';

  it('último dia traz os preços derivados da configuração', () => {
    const mail = renderMail('TRIAL_LAST_DAY', {
      appUrl,
      name: 'Ana',
      prices: { monthlyCents: 2500, annualCents: 17500 },
    });
    expect(mail.text).toContain('R$ 175,00 por ano: R$ 14,58 por mês, cerca de R$ 0,48 por dia');
    expect(mail.text).toContain('No Mensal, R$ 25,00 por mês.');
    expect(mail.text).toContain(`${appUrl}/assinatura`);
    expect(mail.text).toContain('Dicas do Lastro');
  });

  it('lembrete de Pix manda gerar um código novo; boleto válido mostra o vencimento', () => {
    const pix = renderMail('PAYMENT_PENDING', {
      appUrl,
      payment: { method: 'PIX', plan: 'ANNUAL', amountCents: 17500 },
    });
    expect(pix.subject).toBe('Seu pagamento do Lastro não foi concluído');
    expect(pix.text).toContain('Lastro Anual (R$ 175,00)');
    expect(pix.text).toContain('gere um código novo');
    expect(pix.text).not.toContain('Dicas do Lastro');

    const boleto = renderMail('PAYMENT_PENDING', {
      appUrl,
      payment: {
        method: 'BOLETO',
        plan: 'MONTHLY',
        amountCents: 2500,
        boletoUrl: 'https://pay.example/boleto/1',
        boletoDueAt: new Date('2026-12-20T15:00:00Z'),
        reminder: 'second',
      },
    });
    expect(boleto.subject).toBe('Lembrete: sua assinatura do Lastro está esperando');
    expect(boleto.text).toContain('Seu boleto vence em 20/12.');
    expect(boleto.text).toContain('https://pay.example/boleto/1');
  });

  it('recuperação: oferta dos 7 dias e lembrete com os preços', () => {
    const extend = renderMail('WINBACK_EXTEND', { appUrl, name: 'Ana' });
    expect(extend.subject).toBe('Mais 7 dias para testar o Lastro');
    expect(extend.text).toContain(`${appUrl}/assinatura`);
    expect(extend.text).toContain('uma vez por conta');
    const plans = renderMail('WINBACK_PLANS', {
      appUrl,
      prices: { monthlyCents: 2500, annualCents: 17500 },
    });
    expect(plans.text).toContain('Nada foi apagado');
    expect(plans.text).toContain('R$ 14,58 por mês');
  });

  it('dicas apontam para importar e para conectar ao Claude', () => {
    expect(renderMail('TRIAL_IMPORT_NUDGE', { appUrl }).text).toContain(
      `${appUrl}/lancamentos/importar`,
    );
    expect(renderMail('TRIAL_CONNECTOR', { appUrl }).text).toContain(`${appUrl}/conectar-claude`);
  });
});
