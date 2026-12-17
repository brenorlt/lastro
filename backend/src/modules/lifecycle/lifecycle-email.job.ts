import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service.js';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma, type LifecycleEmailKind } from '../../generated/prisma/client.js';
import { MailService } from '../mail/mail.service.js';
import type { MailKind, MailParams } from '../mail/mail.types.js';
import { mergeNotificationPrefs } from '../users/notification-prefs.js';

const JOB_INTERVAL_MS = 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** Dicas do teste grátis: no máximo uma a cada 20 h, para não empilhar e-mails no mesmo dia. */
const TIP_COOLDOWN_MS = 20 * HOUR_MS;
/** Trials mais antigos que isso não entram (ex.: no primeiro deploy, quem já está no fim). */
const TRIAL_LOOKBACK_MS = 14 * DAY_MS;

/** Pagamento pendente: 1º lembrete após 1 h, 2º após 24 h; olha só os últimos 3 dias. */
const FIRST_REMINDER_AFTER_MS = HOUR_MS;
const SECOND_REMINDER_AFTER_MS = DAY_MS;
const PAYMENT_LOOKBACK_MS = 3 * DAY_MS;
/** Teto de lembretes de pagamento por pessoa a cada 7 dias (várias tentativas de Pix contam juntas). */
const MAX_PAYMENT_REMINDERS_PER_WEEK = 2;

type TrialTip = Extract<LifecycleEmailKind, `TRIAL_${string}`>;

export interface TrialCandidate {
  createdAt: Date;
  trialEndsAt: Date;
  expiryNoticeSentAt: Date | null;
  transactions: number;
  imports: number;
  activeConnections: number;
  sent: { kind: LifecycleEmailKind; sentAt: Date }[];
}

/**
 * Qual dica do teste grátis enviar agora, se alguma. Regras, na ordem:
 *  - TRIAL_LAST_DAY: faltam 24 h ou menos, e o aviso "vence em N dias" já saiu há 12 h ou mais;
 *  - TRIAL_CONNECTOR: 2+ dias de teste, já tem lançamentos ou importação e não conectou a IA;
 *  - TRIAL_IMPORT_NUDGE: entre 3 h e 2 dias de teste, sem nenhum lançamento nem importação.
 * Cada dica sai uma vez só, e nunca duas em menos de 20 h.
 */
export function pickTrialTip(c: TrialCandidate, now: Date): TrialTip | null {
  const t = now.getTime();
  if (c.sent.some((s) => t - s.sentAt.getTime() < TIP_COOLDOWN_MS)) return null;
  const sent = new Set(c.sent.map((s) => s.kind));
  const age = t - c.createdAt.getTime();
  const left = c.trialEndsAt.getTime() - t;
  const hasData = c.transactions + c.imports > 0;

  if (
    !sent.has('TRIAL_LAST_DAY') &&
    left > 0 &&
    left <= DAY_MS &&
    c.expiryNoticeSentAt !== null &&
    t - c.expiryNoticeSentAt.getTime() >= 12 * HOUR_MS
  ) {
    return 'TRIAL_LAST_DAY';
  }
  if (
    !sent.has('TRIAL_CONNECTOR') &&
    age >= 2 * DAY_MS &&
    left > DAY_MS &&
    hasData &&
    c.activeConnections === 0
  ) {
    return 'TRIAL_CONNECTOR';
  }
  if (!sent.has('TRIAL_IMPORT_NUDGE') && age >= 3 * HOUR_MS && age <= 2 * DAY_MS && !hasData) {
    return 'TRIAL_IMPORT_NUDGE';
  }
  return null;
}

export interface PaymentCandidate {
  id: string;
  createdAt: Date;
  /** Já pagou alguma cobrança criada depois desta (outro método, outra tentativa)? */
  paidAfter: boolean;
  /** Lembretes de pagamento já enviados a esta pessoa (qualquer cobrança). */
  reminders: { kind: LifecycleEmailKind; refId: string; sentAt: Date }[];
}

/** Qual lembrete de pagamento enviar para a cobrança pendente mais recente da pessoa. */
export function pickPaymentReminder(
  c: PaymentCandidate,
  now: Date,
): 'PAYMENT_PENDING_FIRST' | 'PAYMENT_PENDING_SECOND' | null {
  const t = now.getTime();
  if (c.paidAfter) return null;
  const lastWeek = c.reminders.filter((r) => t - r.sentAt.getTime() < 7 * DAY_MS);
  if (lastWeek.length >= MAX_PAYMENT_REMINDERS_PER_WEEK) return null;
  if (lastWeek.some((r) => t - r.sentAt.getTime() < TIP_COOLDOWN_MS)) return null;

  const age = t - c.createdAt.getTime();
  const forThis = c.reminders.filter((r) => r.refId === c.id).map((r) => r.kind);
  if (forThis.includes('PAYMENT_PENDING_SECOND')) return null;
  if (forThis.includes('PAYMENT_PENDING_FIRST')) {
    return age >= SECOND_REMINDER_AFTER_MS ? 'PAYMENT_PENDING_SECOND' : null;
  }
  return age >= FIRST_REMINDER_AFTER_MS ? 'PAYMENT_PENDING_FIRST' : null;
}

/**
 * E-mails de ciclo de vida, de hora em hora:
 *  - dicas do teste grátis conforme o que a pessoa já fez (importar o extrato, conectar a IA,
 *    último dia), respeitando a preferência "Dicas do Lastro" e o canal de e-mail;
 *  - lembrete de Pix, boleto ou cartão gerado e não pago (até dois, em 1 h e 24 h).
 * Cada envio é registrado em lifecycle_emails antes de sair, então nada se repete, nem com
 * duas instâncias rodando. Desligado em NODE_ENV=test; `run(now)` exposto para testes.
 */
@Injectable()
export class LifecycleEmailJobService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(LifecycleEmailJobService.name);
  private timer?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
    private readonly mail: MailService,
  ) {}

  onModuleInit(): void {
    if (this.config.isTest) return;
    this.timer = setInterval(() => void this.run(), JOB_INTERVAL_MS);
    this.timer.unref();
    setTimeout(() => void this.run(), 90_000).unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.timer);
  }

  async run(now: Date = new Date()): Promise<{ trialTips: number; paymentReminders: number }> {
    const trialTips = await this.sendTrialTips(now);
    const paymentReminders = await this.sendPaymentReminders(now);
    if (trialTips || paymentReminders) this.logger.log({ trialTips, paymentReminders });
    return { trialTips, paymentReminders };
  }

  private get prices() {
    return {
      monthlyCents: this.config.get('BILLING_PLAN_PRICE_CENTS'),
      annualCents: this.config.get('BILLING_ANNUAL_PRICE_CENTS'),
    };
  }

  /** E-mail só para endereço confirmado quando a confirmação é exigida. */
  private canEmail(emailVerifiedAt: Date | null): boolean {
    return emailVerifiedAt !== null || !this.config.get('AUTH_REQUIRE_EMAIL_VERIFICATION');
  }

  private async sendTrialTips(now: Date): Promise<number> {
    const trials = await this.prisma.subscription.findMany({
      where: {
        status: 'TRIALING',
        trialEndsAt: { gt: now },
        createdAt: { gte: new Date(now.getTime() - TRIAL_LOOKBACK_MS) },
      },
      select: {
        createdAt: true,
        trialEndsAt: true,
        expiryNoticeSentAt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            emailVerifiedAt: true,
            notificationPrefs: true,
            lifecycleEmails: {
              where: { kind: { in: ['TRIAL_IMPORT_NUDGE', 'TRIAL_CONNECTOR', 'TRIAL_LAST_DAY'] } },
              select: { kind: true, sentAt: true },
            },
            _count: {
              select: {
                transactions: true,
                importBatches: true,
                appConnections: { where: { revokedAt: null } },
              },
            },
          },
        },
      },
    });

    let sent = 0;
    for (const trial of trials) {
      const { user } = trial;
      if (!this.canEmail(user.emailVerifiedAt)) continue;
      const prefs = mergeNotificationPrefs(user.notificationPrefs);
      if (!prefs.channels.email || !prefs.productTips) continue;

      const tip = pickTrialTip(
        {
          createdAt: trial.createdAt,
          trialEndsAt: trial.trialEndsAt,
          expiryNoticeSentAt: trial.expiryNoticeSentAt,
          transactions: user._count.transactions,
          imports: user._count.importBatches,
          activeConnections: user._count.appConnections,
          sent: user.lifecycleEmails,
        },
        now,
      );
      if (!tip) continue;
      const params: MailParams = { name: user.name };
      if (tip === 'TRIAL_LAST_DAY') params.prices = this.prices;
      if (await this.claimAndSend(user.id, tip, '', tip, user.email, params, now)) sent++;
    }
    return sent;
  }

  private async sendPaymentReminders(now: Date): Promise<number> {
    const pending = await this.prisma.payment.findMany({
      where: {
        status: { in: ['PENDING', 'EXPIRED'] },
        createdAt: {
          lte: new Date(now.getTime() - FIRST_REMINDER_AFTER_MS),
          gte: new Date(now.getTime() - PAYMENT_LOOKBACK_MS),
        },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        method: true,
        plan: true,
        amount: true,
        checkoutUrl: true,
        expiresAt: true,
        createdAt: true,
        user: {
          select: {
            email: true,
            name: true,
            emailVerifiedAt: true,
            lifecycleEmails: {
              where: { kind: { in: ['PAYMENT_PENDING_FIRST', 'PAYMENT_PENDING_SECOND'] } },
              select: { kind: true, refId: true, sentAt: true },
            },
            payments: {
              where: { status: 'PAID' },
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: { createdAt: true },
            },
          },
        },
      },
    });

    let sent = 0;
    const seen = new Set<string>();
    for (const payment of pending) {
      // Só a tentativa mais recente de cada pessoa (a lista vem da mais nova para a mais antiga).
      if (seen.has(payment.userId)) continue;
      seen.add(payment.userId);
      const { user } = payment;
      if (!this.canEmail(user.emailVerifiedAt)) continue;

      const lastPaid = user.payments[0]?.createdAt;
      const reminder = pickPaymentReminder(
        {
          id: payment.id,
          createdAt: payment.createdAt,
          paidAfter: lastPaid !== undefined && lastPaid >= payment.createdAt,
          reminders: user.lifecycleEmails,
        },
        now,
      );
      if (!reminder) continue;

      const boletoOpen =
        payment.method === 'BOLETO' &&
        payment.checkoutUrl !== null &&
        payment.expiresAt !== null &&
        payment.expiresAt > now;
      const params: MailParams = {
        name: user.name,
        payment: {
          method: payment.method,
          plan: payment.plan,
          amountCents: payment.amount.times(100).toNumber(),
          boletoUrl: boletoOpen ? payment.checkoutUrl! : undefined,
          boletoDueAt: boletoOpen ? payment.expiresAt! : undefined,
          reminder: reminder === 'PAYMENT_PENDING_SECOND' ? 'second' : 'first',
        },
      };
      if (
        await this.claimAndSend(
          payment.userId,
          reminder,
          payment.id,
          'PAYMENT_PENDING',
          user.email,
          params,
          now,
        )
      ) {
        sent++;
      }
    }
    return sent;
  }

  /**
   * Registra o envio e só então manda o e-mail. Se outra execução já registrou o mesmo
   * (userId, kind, refId), a restrição única recusa e este e-mail não sai de novo.
   */
  private async claimAndSend(
    userId: string,
    kind: LifecycleEmailKind,
    refId: string,
    mailKind: MailKind,
    to: string,
    params: MailParams,
    now: Date,
  ): Promise<boolean> {
    try {
      await this.prisma.lifecycleEmail.create({ data: { userId, kind, refId, sentAt: now } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return false;
      throw err;
    }
    await this.mail.send(mailKind, to, params);
    return true;
  }
}
