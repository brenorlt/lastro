import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { AppException } from '../../common/errors/app.exception.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { Decimal } from '../../common/utils/money.js';
import { AppConfigService } from '../../config/app-config.service.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { BillingPlan, Subscription } from '../../generated/prisma/client.js';
import { AbacatePayClient } from './abacatepay.client.js';
import type {
  BillingStatusDto,
  BoletoCheckoutDto,
  HostedCheckoutDto,
  PixCheckoutDto,
} from './billing.dto.js';
import {
  canExtendTrial,
  externalIdFor,
  FREE_LIMITS,
  nextPeriodEnd,
  parseExternalId,
  planFromAmount,
  TRIAL_EXTENSION_DAYS,
} from './plan.js';

// A AbacatePay trata `externalId` como chave de idempotência: reemitir Pix para o mesmo
// usuário enquanto a cobrança anterior está válida retorna a MESMA cobrança. Um Pix de
// validade curta evita ficar preso a uma cobrança velha por muito tempo.
const PIX_EXPIRES_IN_SECONDS = 5 * 60;

// Chave usada pela AbacatePay para assinar o corpo dos webhooks (HMAC-SHA256), documentada
// publicamente em https://docs.abacatepay.com/pages/webhooks — é a mesma para todo cliente
// AbacatePay; a defesa por conta é o `secret` que definimos na query string do webhook.
const ABACATEPAY_HMAC_KEY =
  't9dXRhHHo3yDEj5pVDYz0frf7q6bMKyMRmxxCPIPp3RCplBfXRxqlC6ZpiWmOqj4L63qEaeUOtrCI8P0VMUgo6iIga2ri9ogaHFs0WIIywSMg0q7RmBfybe1E5XJcfC4IW3alNqym0tXoAKkzvfEjZxV6bE0oG2zJrNNYmUCKZyV0KZ3JS8Votf9EAWWYdiDkMkpbMdPggfh1EqHlVkMiTady6jOR3hyzGEHrIz2Ret0xHKMbiqkr9HS1JhNHDX9';

// Recorrência sem webhook de renovação por mais que isso (ex.: evento perdido) volta a
// cair para o plano Grátis pelo job — cobre as retentativas de cobrança da AbacatePay (3 x 1 dia).
export const RECURRING_GRACE_DAYS = 5;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface WebhookBillingLike {
  id: string;
  externalId?: string | null;
  amount: number;
  methods?: string[];
  customerId?: string | null;
  // `SUBSCRIPTION` no checkout que originou/renovou uma assinatura.
  frequency?: string;
}

interface WebhookPayload {
  // A doc promete `id` no topo do payload pra dedupe, mas já chegou evento real sem
  // esse campo — tratamos como opcional e caímos pro id da cobrança (ver handleWebhook).
  id?: string;
  event: string;
  data: {
    checkout?: WebhookBillingLike;
    transparent?: WebhookBillingLike;
    // Eventos subscription.*: a cobrança do ciclo vem em `payment` (char_..., única por ciclo).
    payment?: WebhookBillingLike;
    customer?: { id: string } | null;
    subscription?: {
      id: string;
      amount: number;
      method: 'PIX' | 'CARD';
      status: string;
      cancelledDueTo?: string | null;
    };
  };
}

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly productIdCache = new Map<string, string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
    private readonly abacatepay: AbacatePayClient,
  ) {}

  private get planPriceCents(): number {
    return this.config.get('BILLING_PLAN_PRICE_CENTS');
  }

  private get annualPriceCents(): number {
    return this.config.get('BILLING_ANNUAL_PRICE_CENTS');
  }

  private priceCents(plan: BillingPlan): number {
    return plan === 'ANNUAL' ? this.annualPriceCents : this.planPriceCents;
  }

  private get prices() {
    return { monthlyCents: this.planPriceCents, annualCents: this.annualPriceCents };
  }

  private centsToAmount(cents: number): Decimal {
    return new Decimal(cents).dividedBy(100);
  }

  async getStatus(userId: string): Promise<BillingStatusDto> {
    const subscription = await this.prisma.subscription.findUnique({ where: { userId } });
    if (!subscription) throw new AppException(ErrorCode.USER_NOT_FOUND);
    const trialExtensionAvailable =
      subscription.status === 'FREE' && (await this.canExtend(subscription, new Date()));
    return {
      status: subscription.status,
      plan: subscription.plan,
      trialEndsAt: subscription.trialEndsAt.toISOString(),
      currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() ?? null,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      hasRecurringSubscription: hasActiveRecurrence(subscription),
      planPrice: this.centsToAmount(this.planPriceCents).toFixed(2),
      annualPrice: this.centsToAmount(this.annualPriceCents).toFixed(2),
      freeLimits: { ...FREE_LIMITS },
      trialExtensionAvailable,
    };
  }

  private async canExtend(subscription: Subscription, now: Date): Promise<boolean> {
    const paid = await this.prisma.payment.count({
      where: { userId: subscription.userId, status: 'PAID' },
    });
    return canExtendTrial(subscription, paid > 0, now);
  }

  /**
   * Recuperação de trial vencido: devolve o acesso completo por TRIAL_EXTENSION_DAYS dias,
   * uma vez por conta. Depois disso, o job de expiração volta a passar para o Grátis.
   */
  async extendTrial(userId: string): Promise<BillingStatusDto> {
    const now = new Date();
    const subscription = await this.prisma.subscription.findUnique({ where: { userId } });
    if (!subscription || !(await this.canExtend(subscription, now))) {
      throw new AppException(ErrorCode.TRIAL_EXTENSION_UNAVAILABLE);
    }
    // Condicional: dois cliques ao mesmo tempo → só um estende.
    const { count } = await this.prisma.subscription.updateMany({
      where: { userId, status: 'FREE', trialExtendedAt: null },
      data: {
        status: 'TRIALING',
        trialEndsAt: new Date(now.getTime() + TRIAL_EXTENSION_DAYS * 24 * 60 * 60 * 1000),
        trialExtendedAt: now,
        // Novo ciclo de teste: o aviso "vence em N dias" pode sair de novo.
        expiryNoticeSentAt: null,
      },
    });
    if (count !== 1) throw new AppException(ErrorCode.TRIAL_EXTENSION_UNAVAILABLE);
    this.logger.log({ userId, event: 'trial_extended' });
    return this.getStatus(userId);
  }

  private async ensureCustomerId(userId: string): Promise<string> {
    const subscription = await this.prisma.subscription.findUniqueOrThrow({ where: { userId } });
    if (subscription.abacatepayCustomerId) return subscription.abacatepayCustomerId;
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, name: true },
    });
    const customer = await this.abacatepay.createCustomer({ email: user.email, name: user.name });
    await this.prisma.subscription.update({
      where: { userId },
      data: { abacatepayCustomerId: customer.id },
    });
    return customer.id;
  }

  /**
   * Produto da AbacatePay para os checkouts hospedados. O preço entra no `externalId`
   * porque o produto guarda o valor — mudar BILLING_PLAN_PRICE_CENTS ou
   * BILLING_ANNUAL_PRICE_CENTS cria um produto novo. Os ids do mensal são os de antes do
   * plano anual, para reaproveitar os produtos que já existem na AbacatePay.
   */
  private async ensureProductId(
    kind: 'one-time' | 'subscription',
    plan: BillingPlan,
  ): Promise<string> {
    const priceCents = this.priceCents(plan);
    const product =
      plan === 'ANNUAL'
        ? {
            externalId: `lastro-anual-${kind === 'one-time' ? 'avulso' : 'recorrente'}-${priceCents}`,
            name: kind === 'one-time' ? 'Lastro Anual - 12 meses' : 'Lastro Anual - recorrente',
            cycle: 'ANNUALLY' as const,
          }
        : {
            externalId: `lastro-completo-${kind === 'one-time' ? 'avulso' : 'mensal'}-${priceCents}`,
            name: kind === 'one-time' ? 'Lastro Completo - 30 dias' : 'Lastro Completo - mensal',
            cycle: 'MONTHLY' as const,
          };
    const cached = this.productIdCache.get(product.externalId);
    if (cached) return cached;
    const created = await this.abacatepay.ensureProduct({
      externalId: product.externalId,
      name: product.name,
      priceCents,
      cycle: kind === 'subscription' ? product.cycle : undefined,
    });
    const productId = created.id;
    this.productIdCache.set(product.externalId, productId);
    return productId;
  }

  private hostedCheckoutUrls() {
    const appUrl = this.config.get('APP_URL');
    return { returnUrl: `${appUrl}/assinatura`, completionUrl: `${appUrl}/assinatura?pago=1` };
  }

  async checkoutPix(userId: string, plan: BillingPlan = 'MONTHLY'): Promise<PixCheckoutDto> {
    const charge = await this.createOneTimeCharge(userId, 'PIX', plan);
    return {
      id: charge.id,
      brCode: charge.brCode,
      brCodeBase64: charge.brCodeBase64,
      expiresAt: charge.expiresAt,
    };
  }

  async checkoutBoleto(
    userId: string,
    taxId: string,
    plan: BillingPlan = 'MONTHLY',
  ): Promise<BoletoCheckoutDto> {
    await this.prisma.user.update({ where: { id: userId }, data: { taxId } });
    const charge = await this.createOneTimeCharge(userId, 'BOLETO', plan);
    return {
      id: charge.id,
      // Sempre presentes quando method = "BOLETO" — garantido pela AbacatePay.
      barCode: charge.barCode!,
      url: charge.url!,
      brCode: charge.brCode,
      brCodeBase64: charge.brCodeBase64,
      expiresAt: charge.expiresAt,
    };
  }

  /**
   * Cartão à vista no checkout hospedado da AbacatePay, sem renovar: 30 dias de acesso no
   * mensal, 12 meses no anual.
   */
  async checkoutCard(userId: string, plan: BillingPlan = 'MONTHLY'): Promise<HostedCheckoutDto> {
    const [customerId, productId] = await Promise.all([
      this.ensureCustomerId(userId),
      this.ensureProductId('one-time', plan),
    ]);
    const checkout = await this.abacatepay.createCardCheckout({
      productId,
      customerId,
      externalId: externalIdFor(userId, plan),
      ...this.hostedCheckoutUrls(),
    });
    const subscription = await this.prisma.subscription.findUniqueOrThrow({ where: { userId } });
    const paymentData = {
      userId,
      subscriptionId: subscription.id,
      method: 'CARD' as const,
      status: 'PENDING' as const,
      plan,
      amount: this.centsToAmount(this.priceCents(plan)),
      checkoutUrl: checkout.url,
    };
    await this.prisma.payment.upsert({
      where: { abacatepayChargeId: checkout.id },
      create: { ...paymentData, abacatepayChargeId: checkout.id },
      update: paymentData,
    });
    return { url: checkout.url };
  }

  /** Assinatura no cartão (mensal ou anual) — renova sozinha até o usuário cancelar. */
  async checkoutSubscription(
    userId: string,
    plan: BillingPlan = 'MONTHLY',
  ): Promise<HostedCheckoutDto> {
    const current = await this.prisma.subscription.findUniqueOrThrow({ where: { userId } });
    if (hasActiveRecurrence(current)) {
      throw new AppException(ErrorCode.CONFLICT, {
        message: 'Você já tem uma assinatura recorrente ativa',
      });
    }
    const [customerId, productId] = await Promise.all([
      this.ensureCustomerId(userId),
      this.ensureProductId('subscription', plan),
    ]);
    const checkout = await this.abacatepay.createSubscriptionCheckout({
      productId,
      customerId,
      externalId: externalIdFor(userId, plan),
      ...this.hostedCheckoutUrls(),
    });
    return { url: checkout.url };
  }

  async cancelSubscription(userId: string): Promise<void> {
    const subscription = await this.prisma.subscription.findUniqueOrThrow({ where: { userId } });
    if (!subscription.abacatepaySubscriptionId || subscription.cancelAtPeriodEnd) return;
    await this.abacatepay.cancelSubscription(subscription.abacatepaySubscriptionId);
    // A AbacatePay cancela na hora, mas o ciclo já pago é do usuário: mantém ACTIVE até
    // currentPeriodEnd (sem multa) e o job de expiração passa para o Grátis quando acabar.
    await this.prisma.subscription.update({
      where: { userId },
      data: { cancelAtPeriodEnd: true },
    });
  }

  private async createOneTimeCharge(userId: string, method: 'PIX' | 'BOLETO', plan: BillingPlan) {
    await this.ensureCustomerId(userId);
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { name: true, taxId: true },
    });
    const charge = await this.abacatepay.createTransparentCharge({
      method,
      amountCents: this.priceCents(plan),
      externalId: externalIdFor(userId, plan),
      description:
        plan === 'ANNUAL'
          ? 'Lastro Anual - 12 meses de acesso'
          : 'Lastro Completo - 30 dias de acesso',
      // Exigido pela AbacatePay só para boleto; `taxId` sempre presente nesse caminho
      // (gravado em checkoutBoleto antes de chegar aqui).
      customer: method === 'BOLETO' ? { name: user.name, taxId: user.taxId! } : undefined,
      expiresInSeconds: method === 'PIX' ? PIX_EXPIRES_IN_SECONDS : undefined,
    });
    const subscription = await this.prisma.subscription.findUniqueOrThrow({ where: { userId } });
    const paymentData = {
      userId,
      subscriptionId: subscription.id,
      method,
      status: 'PENDING' as const,
      plan,
      amount: this.centsToAmount(this.priceCents(plan)),
      pixQrCode: charge.brCode,
      pixQrCodeImage: charge.brCodeBase64,
      barCode: charge.barCode,
      checkoutUrl: charge.url,
      expiresAt: new Date(charge.expiresAt),
    };
    // Enquanto a cobrança anterior for válida, a AbacatePay devolve o mesmo `charge.id`
    // (idempotência por externalId) — upsert evita conflito de unicidade nesse caso.
    await this.prisma.payment.upsert({
      where: { abacatepayChargeId: charge.id },
      create: { ...paymentData, abacatepayChargeId: charge.id },
      update: paymentData,
    });
    return charge;
  }

  /** Verifica os dois mecanismos de segurança documentados e roteia o evento. */
  async handleWebhook(
    rawBody: Buffer,
    secretFromQuery: string | undefined,
    signature: string | undefined,
  ) {
    // .trim() evita 401 silencioso por espaço/quebra de linha colado junto do valor
    // ao configurar ABACATEPAY_WEBHOOK_SECRET no ambiente (erro comum em painéis tipo Render).
    if (secretFromQuery !== this.config.get('ABACATEPAY_WEBHOOK_SECRET').trim()) {
      this.logger.warn('webhook rejeitado: query secret não bate com ABACATEPAY_WEBHOOK_SECRET');
      throw new AppException(ErrorCode.WEBHOOK_SIGNATURE_INVALID);
    }
    if (!signature || !this.verifySignature(rawBody, signature)) {
      this.logger.warn('webhook rejeitado: assinatura HMAC (x-webhook-signature) inválida');
      throw new AppException(ErrorCode.WEBHOOK_SIGNATURE_INVALID);
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as WebhookPayload;
    const billing = payload.data.payment ?? payload.data.checkout ?? payload.data.transparent;
    const dedupeId = payload.id ?? (billing ? `${payload.event}:${billing.id}` : undefined);
    if (dedupeId) {
      try {
        await this.prisma.billingWebhookEvent.create({
          data: { id: dedupeId, event: payload.event },
        });
      } catch (error) {
        if (isUniqueViolation(error)) return; // já processado (retentativa)
        throw error;
      }
    } else {
      this.logger.warn({ event: payload.event }, 'webhook sem id nem cobrança — sem dedupe');
    }

    try {
      await this.routeEvent(payload);
    } catch (error) {
      this.logger.error({
        event: payload.event,
        err: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private verifySignature(rawBody: Buffer, signature: string): boolean {
    const expected = createHmac('sha256', ABACATEPAY_HMAC_KEY).update(rawBody).digest('base64');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private async routeEvent(payload: WebhookPayload): Promise<void> {
    switch (payload.event) {
      case 'checkout.completed':
        // O checkout que origina/renova uma assinatura também é "pago", mas quem libera o
        // acesso nesse caso são os eventos subscription.* — evita somar 30 dias em dobro.
        if (payload.data.checkout?.frequency === 'SUBSCRIPTION') return;
        return this.onOneTimePaid(payload);
      case 'transparent.completed':
        return this.onOneTimePaid(payload);
      case 'subscription.completed':
      case 'subscription.renewed':
        return this.onSubscriptionPaid(payload);
      case 'subscription.cancelled':
        return this.onSubscriptionCancelled(payload);
      default:
        return;
    }
  }

  private async onOneTimePaid(payload: WebhookPayload): Promise<void> {
    const billing = payload.data.checkout ?? payload.data.transparent;
    if (!billing) return;
    const ref = parseExternalId(billing.externalId);
    if (!ref) {
      this.logger.warn({ event: payload.event, billingId: billing.id }, 'sem externalId');
      return;
    }
    const { userId } = ref;
    const method = paymentMethodOf(billing);
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const subscription = await tx.subscription.findUnique({ where: { userId } });
      if (!subscription) return;

      // O plano gravado na cobrança pendente é a fonte mais confiável; o externalId cobre
      // cobranças que não passaram por aqui (ex.: criadas antes do plano anual).
      const pending = await tx.payment.findUnique({
        where: { abacatepayChargeId: billing.id },
        select: { plan: true },
      });
      const plan = pending?.plan ?? ref.plan;

      await tx.payment.upsert({
        where: { abacatepayChargeId: billing.id },
        update: { status: 'PAID', paidAt: now },
        create: {
          userId,
          subscriptionId: subscription.id,
          method,
          status: 'PAID',
          plan,
          amount: this.centsToAmount(billing.amount),
          abacatepayChargeId: billing.id,
          paidAt: now,
        },
      });

      await tx.subscription.update({
        where: { id: subscription.id },
        data: {
          status: 'ACTIVE',
          plan,
          currentPeriodEnd: nextPeriodEnd(subscription.currentPeriodEnd, now, plan),
          // Novo período pago: libera o aviso de "prestes a vencer" para o próximo ciclo.
          expiryNoticeSentAt: null,
        },
      });
    });
  }

  private async onSubscriptionPaid(payload: WebhookPayload): Promise<void> {
    const sub = payload.data.subscription;
    if (!sub) return;
    const subscription = await this.findSubscriptionForEvent(payload);
    if (!subscription) {
      this.logger.warn(
        { event: payload.event, subscriptionId: sub.id },
        'assinante não encontrado',
      );
      return;
    }
    const charge = payload.data.payment ?? payload.data.checkout;
    const now = new Date();
    const plan = this.planForSubscriptionEvent(payload, subscription);

    await this.prisma.$transaction(async (tx) => {
      if (charge) {
        await tx.payment.upsert({
          where: { abacatepayChargeId: charge.id },
          update: { status: 'PAID', paidAt: now },
          create: {
            userId: subscription.userId,
            subscriptionId: subscription.id,
            method: sub.method,
            status: 'PAID',
            plan,
            amount: this.centsToAmount(charge.amount),
            abacatepayChargeId: charge.id,
            paidAt: now,
          },
        });
      }

      await tx.subscription.update({
        where: { id: subscription.id },
        data: {
          status: 'ACTIVE',
          plan,
          abacatepaySubscriptionId: sub.id,
          cancelAtPeriodEnd: false,
          currentPeriodEnd: nextPeriodEnd(subscription.currentPeriodEnd, now, plan),
          expiryNoticeSentAt: null,
        },
      });
    });
  }

  /**
   * Plano de um evento subscription.*: o externalId do checkout (`userId` ou `userId:annual`)
   * na primeira cobrança; nas renovações (externalId null) o plano já gravado para essa mesma
   * assinatura; em último caso, o preço mais próximo do valor da assinatura.
   */
  private planForSubscriptionEvent(
    payload: WebhookPayload,
    subscription: Subscription,
  ): BillingPlan {
    const { subscription: sub, checkout, payment } = payload.data;
    const ref = parseExternalId(checkout?.externalId ?? payment?.externalId);
    if (ref) return ref.plan;
    if (sub && subscription.abacatepaySubscriptionId === sub.id && subscription.plan) {
      return subscription.plan;
    }
    return planFromAmount(sub?.amount ?? payment?.amount ?? 0, this.prices);
  }

  private async onSubscriptionCancelled(payload: WebhookPayload): Promise<void> {
    const sub = payload.data.subscription;
    // Cancelamento manual (via /billing/cancel-subscription) já foi tratado de forma síncrona;
    // só o cancelamento automático (esgotou as retentativas de cobrança) age aqui: a conta
    // passa para o Grátis na hora — falta de pagamento não é motivo para bloquear.
    if (!sub || sub.cancelledDueTo !== 'max_payment_retries_exceeded') return;
    await this.prisma.subscription.updateMany({
      where: { abacatepaySubscriptionId: sub.id },
      data: { status: 'FREE', plan: null, cancelAtPeriodEnd: true, currentPeriodEnd: new Date() },
    });
  }

  /**
   * Nos eventos de assinatura o `externalId` nem sempre volta preenchido (nas renovações
   * vem null) — tenta, nessa ordem, o id da assinatura, o nosso userId e o cliente AbacatePay.
   */
  private async findSubscriptionForEvent(payload: WebhookPayload): Promise<Subscription | null> {
    const { subscription: sub, checkout, payment, customer } = payload.data;
    if (sub) {
      const bySubscription = await this.prisma.subscription.findUnique({
        where: { abacatepaySubscriptionId: sub.id },
      });
      if (bySubscription) return bySubscription;
    }
    const userId = parseExternalId(checkout?.externalId ?? payment?.externalId)?.userId;
    if (userId && UUID_RE.test(userId)) {
      const byUser = await this.prisma.subscription.findUnique({ where: { userId } });
      if (byUser) return byUser;
    }
    const customerId = customer?.id ?? checkout?.customerId;
    if (customerId) {
      return this.prisma.subscription.findUnique({ where: { abacatepayCustomerId: customerId } });
    }
    return null;
  }
}

function hasActiveRecurrence(
  subscription: Pick<Subscription, 'abacatepaySubscriptionId' | 'cancelAtPeriodEnd'>,
): boolean {
  return Boolean(subscription.abacatepaySubscriptionId) && !subscription.cancelAtPeriodEnd;
}

function paymentMethodOf(billing: WebhookBillingLike): 'PIX' | 'BOLETO' | 'CARD' {
  const method = billing.methods?.[0];
  return method === 'BOLETO' || method === 'CARD' ? method : 'PIX';
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.name === 'PrismaClientKnownRequestError' &&
    (error as { code?: unknown }).code === 'P2002'
  );
}
