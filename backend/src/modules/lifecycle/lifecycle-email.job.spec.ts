import { describe, expect, it } from '@jest/globals';
import { renderMail } from '../mail/mail.templates.js';
import {
  pickPaymentReminder,
  pickTrialTip,
  type PaymentCandidate,
  type TrialCandidate,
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

  it('dicas apontam para importar e para conectar ao Claude', () => {
    expect(renderMail('TRIAL_IMPORT_NUDGE', { appUrl }).text).toContain(
      `${appUrl}/lancamentos/importar`,
    );
    expect(renderMail('TRIAL_CONNECTOR', { appUrl }).text).toContain(`${appUrl}/conectar-claude`);
  });
});
