import { LifecycleEmailJobService } from '../src/modules/lifecycle/lifecycle-email.job.js';
import { authed } from './support/http.js';
import { createTestApp, type TestContext } from './support/test-app.js';

type StatusBody = {
  data: { status: string; trialEndsAt: string; trialExtensionAvailable: boolean };
};

const H = 60 * 60 * 1000;
const D = 24 * H;

describe('E-mails de ciclo de vida (e2e)', () => {
  let ctx: TestContext;
  let job: LifecycleEmailJobService;

  beforeAll(async () => {
    ctx = await createTestApp();
    job = ctx.app.get(LifecycleEmailJobService);
  });

  afterAll(async () => {
    await ctx.cleanup();
  });

  /** Usuário verificado com assinatura em teste grátis, começada em `startedAt`. */
  async function trialUser(label: string, startedAt: Date, prefs?: object) {
    const user = await ctx.createVerifiedUser(label);
    if (prefs) {
      await ctx.prisma.user.update({ where: { id: user.id }, data: { notificationPrefs: prefs } });
    }
    const subscription = await ctx.prisma.subscription.create({
      data: {
        userId: user.id,
        status: 'TRIALING',
        createdAt: startedAt,
        trialEndsAt: new Date(startedAt.getTime() + 7 * D),
      },
    });
    return { user, subscription };
  }

  it('teste grátis sem dados: dica de importar o extrato, uma vez só', async () => {
    const start = new Date();
    const { user } = await trialUser('lc-import', start);

    await job.run(new Date(start.getTime() + 2 * H));
    expect(ctx.mail.find(user.email, 'TRIAL_IMPORT_NUDGE')).toHaveLength(0);

    await job.run(new Date(start.getTime() + 4 * H));
    await job.run(new Date(start.getTime() + 5 * H));
    const sent = ctx.mail.find(user.email, 'TRIAL_IMPORT_NUDGE');
    expect(sent).toHaveLength(1);
    expect(sent[0].text).toContain('/lancamentos/importar');
  });

  it('quem desligou "Dicas do Lastro" não recebe dica do teste', async () => {
    const start = new Date();
    const { user } = await trialUser('lc-optout', start, { productTips: false });
    await job.run(new Date(start.getTime() + 4 * H));
    expect(ctx.mail.find(user.email, 'TRIAL_IMPORT_NUDGE')).toHaveLength(0);
  });

  it('último dia, depois do aviso de vencimento, com os preços do plano', async () => {
    const now = new Date();
    const start = new Date(now.getTime() - 6 * D - 4 * H);
    const { user, subscription } = await trialUser('lc-lastday', start);
    await ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { expiryNoticeSentAt: new Date(now.getTime() - 2 * D) },
    });

    await job.run(now);
    const sent = ctx.mail.find(user.email, 'TRIAL_LAST_DAY');
    expect(sent).toHaveLength(1);
    expect(sent[0].text).toContain('R$ 175,00 por ano');
  });

  it('Pix gerado e não pago: lembrete em 1 h e em 24 h, depois para', async () => {
    const now = new Date();
    const { user, subscription } = await trialUser('lc-pix', new Date(now.getTime() - D));
    await ctx.prisma.payment.create({
      data: {
        userId: user.id,
        subscriptionId: subscription.id,
        method: 'PIX',
        status: 'PENDING',
        plan: 'ANNUAL',
        amount: '175.00',
        abacatepayChargeId: `${ctx.emailPrefix}pix-pending`,
        createdAt: new Date(now.getTime() - 2 * H),
        expiresAt: new Date(now.getTime() - 2 * H + 5 * 60 * 1000),
      },
    });

    await job.run(now);
    await job.run(new Date(now.getTime() + H));
    expect(ctx.mail.find(user.email, 'PAYMENT_PENDING')).toHaveLength(1);

    await job.run(new Date(now.getTime() + 23 * H));
    await job.run(new Date(now.getTime() + 40 * H));
    const sent = ctx.mail.find(user.email, 'PAYMENT_PENDING');
    expect(sent).toHaveLength(2);
    expect(sent[0].subject).toBe('Seu pagamento do Lastro não foi concluído');
    expect(sent[1].subject).toBe('Lembrete: sua assinatura do Lastro está esperando');
    expect(sent[0].text).toContain('Lastro Anual (R$ 175,00)');
  });

  it('não lembra o Pix pendente de quem pagou depois', async () => {
    const now = new Date();
    const { user, subscription } = await trialUser('lc-paid', new Date(now.getTime() - D));
    const base = {
      userId: user.id,
      subscriptionId: subscription.id,
      method: 'PIX' as const,
      plan: 'MONTHLY' as const,
      amount: '25.00',
    };
    await ctx.prisma.payment.create({
      data: {
        ...base,
        status: 'PENDING',
        abacatepayChargeId: `${ctx.emailPrefix}pix-old`,
        createdAt: new Date(now.getTime() - 3 * H),
      },
    });
    await ctx.prisma.payment.create({
      data: {
        ...base,
        status: 'PAID',
        paidAt: new Date(now.getTime() - 2 * H),
        abacatepayChargeId: `${ctx.emailPrefix}pix-paid`,
        createdAt: new Date(now.getTime() - 2 * H),
      },
    });

    await job.run(now);
    expect(ctx.mail.find(user.email, 'PAYMENT_PENDING')).toHaveLength(0);
  });

  it('trial vencido: oferta dos 7 dias por e-mail, extensão única e lembrete depois', async () => {
    const now = new Date();
    const { user, subscription } = await trialUser('lc-winback', new Date(now.getTime() - 11 * D));
    await ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'FREE', trialEndsAt: new Date(now.getTime() - 4 * D) },
    });
    const { accessToken } = await ctx.issueAccessToken(user.id);
    const client = authed(ctx.http, accessToken, ctx.ip());

    const before = (await client.get('/api/billing/status').expect(200)).body as StatusBody;
    expect(before.data.trialExtensionAvailable).toBe(true);

    await job.run(now);
    expect(ctx.mail.find(user.email, 'WINBACK_EXTEND')).toHaveLength(1);

    const extended = (await client.post('/api/billing/trial-extension').expect(200))
      .body as StatusBody;
    expect(extended.data).toMatchObject({ status: 'TRIALING', trialExtensionAvailable: false });
    const days = (new Date(extended.data.trialEndsAt).getTime() - Date.now()) / D;
    expect(days).toBeGreaterThan(6.9);
    expect(days).toBeLessThanOrEqual(7);
    // Uma vez por conta: nem de novo agora, nem depois de vencer outra vez.
    await client.post('/api/billing/trial-extension').expect(409);
    await ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'FREE', trialEndsAt: new Date(now.getTime() - 15 * D) },
    });
    await client.post('/api/billing/trial-extension').expect(409);

    await job.run(new Date(now.getTime() + D));
    const plans = ctx.mail.find(user.email, 'WINBACK_PLANS');
    expect(plans).toHaveLength(1);
    expect(plans[0].text).toContain('R$ 175,00 por ano');
    expect(ctx.mail.find(user.email, 'WINBACK_EXTEND')).toHaveLength(1);
  });

  it('a extensão não sai antes de 3 dias do fim do teste nem para quem pagou', async () => {
    const now = new Date();
    const { user, subscription } = await trialUser('lc-noext', new Date(now.getTime() - 8 * D));
    await ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'FREE', trialEndsAt: new Date(now.getTime() - D) },
    });
    const { accessToken } = await ctx.issueAccessToken(user.id);
    const client = authed(ctx.http, accessToken, ctx.ip());
    await client.post('/api/billing/trial-extension').expect(409);

    await ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { trialEndsAt: new Date(now.getTime() - 5 * D) },
    });
    await ctx.prisma.payment.create({
      data: {
        userId: user.id,
        subscriptionId: subscription.id,
        method: 'PIX',
        status: 'PAID',
        plan: 'MONTHLY',
        amount: '25.00',
        paidAt: new Date(now.getTime() - 9 * D),
        abacatepayChargeId: `${ctx.emailPrefix}paid-before`,
      },
    });
    await client.post('/api/billing/trial-extension').expect(409);
  });
});
