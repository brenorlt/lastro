import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { todayIn } from '../src/common/utils/date-only.js';
import { type AuthedClient, type ErrorBody, quickUser } from './support/http.js';
import { createTestApp, type TestContext } from './support/test-app.js';

const data = <T>(res: { body: unknown }) => (res.body as { data: T }).data;
const error = (res: { body: unknown }) => res.body as ErrorBody;

const ACCOUNT = { type: 'CHECKING', initialBalance: '0.00', color: '#8B5CF6', icon: 'wallet' };
const CARD = { brand: 'VISA', limit: '1000.00', closingDay: 3, dueDay: 10, color: '#000000' };
const GOAL = { category: 'OTHER', targetAmount: '1000.00' };
const TODAY = todayIn('America/Sao_Paulo');

function ofx(memo: string): Buffer {
  const date = TODAY.replaceAll('-', '');
  return Buffer.from(
    `OFXHEADER:100\nDATA:OFXSGML\n\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>\n` +
      `<STMTTRN>\n<TRNTYPE>OTHER\n<DTPOSTED>${date}\n<TRNAMT>-10.00\n<FITID>${memo}\n<MEMO>${memo}\n</STMTTRN>\n` +
      `</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`,
  );
}

interface PreviewRow {
  externalId: string;
  type: string;
  amount: string;
  description: string;
  date: string;
  categoryId: string | null;
}

describe('Plano Grátis: limites por contagem (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(async () => {
    await ctx.cleanup();
  });

  async function setStatus(userId: string, status: 'FREE' | 'TRIALING') {
    await ctx.prisma.subscription.upsert({
      where: { userId },
      update: { status },
      create: { userId, status, trialEndsAt: new Date(Date.now() - 1000) },
    });
  }

  async function freeUser(label: string): Promise<{ client: AuthedClient; userId: string }> {
    const { user, client } = await quickUser(ctx, label);
    await setStatus(user.id, 'FREE');
    return { client, userId: user.id };
  }

  function expectLimit(res: { body: unknown }, field: string) {
    expect(error(res).code).toBe('PLAN_LIMIT');
    expect(error(res).details?.[0]?.field).toBe(field);
  }

  it('contas: até 2 no Grátis, e arquivar não libera vaga', async () => {
    const { client } = await freeUser('free-accounts');
    const a = data<{ id: string }>(
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name: 'A' })
        .expect(201),
    );
    await client
      .post('/api/accounts')
      .send({ ...ACCOUNT, name: 'B' })
      .expect(201);
    expectLimit(
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name: 'C' })
        .expect(403),
      'accounts',
    );

    await client.post(`/api/accounts/${a.id}/archive`).expect(200);
    expectLimit(
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name: 'D' })
        .expect(403),
      'accounts',
    );
  });

  it('cartões: 1 no Grátis', async () => {
    const { client } = await freeUser('free-cards');
    await client
      .post('/api/cards')
      .send({ ...CARD, name: 'Cartão 1' })
      .expect(201);
    expectLimit(
      await client
        .post('/api/cards')
        .send({ ...CARD, name: 'Cartão 2' })
        .expect(403),
      'cards',
    );
  });

  it('metas: 1 no Grátis', async () => {
    const { client } = await freeUser('free-goals');
    await client
      .post('/api/goals')
      .send({ ...GOAL, name: 'Meta 1' })
      .expect(201);
    expectLimit(
      await client
        .post('/api/goals')
        .send({ ...GOAL, name: 'Meta 2' })
        .expect(403),
      'goals',
    );
  });

  it('importação: 1 por mês no Grátis (barrada já na prévia da segunda)', async () => {
    const { client, userId } = await freeUser('free-imports');
    const account = data<{ id: string }>(
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name: 'Conta' })
        .expect(201),
    ).id;
    const preview = (memo: string) =>
      client
        .post('/api/imports/preview')
        .attach('file', ofx(memo), 'extrato.ofx')
        .field('accountId', account);

    const rows = data<{ rows: PreviewRow[] }>(await preview('PRIMEIRA').expect(200)).rows;
    const commitRows = rows.map(({ externalId, type, amount, description, date, categoryId }) => ({
      externalId,
      type,
      amount,
      description,
      date,
      categoryId,
    }));
    await client.post('/api/imports').send({ accountId: account, rows: commitRows }).expect(201);
    expect(await ctx.prisma.importBatch.count({ where: { userId } })).toBe(1);

    expectLimit(await preview('SEGUNDA').expect(403), 'imports');
    expectLimit(
      await client.post('/api/imports').send({ accountId: account, rows: commitRows }).expect(403),
      'imports',
    );

    // Importação de um mês anterior não conta para o mês atual.
    await ctx.prisma.importBatch.updateMany({
      where: { userId },
      data: { createdAt: new Date(Date.UTC(2020, 0, 15)) },
    });
    await preview('SEGUNDA').expect(200);
  });

  it('no teste (acesso completo) não há limite', async () => {
    const { user: trialUser, client } = await quickUser(ctx, 'trial-unlimited');
    await setStatus(trialUser.id, 'TRIALING');
    for (const name of ['A', 'B', 'C']) {
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name })
        .expect(201);
    }
    await client
      .post('/api/cards')
      .send({ ...CARD, name: 'Cartão 1' })
      .expect(201);
    await client
      .post('/api/cards')
      .send({ ...CARD, name: 'Cartão 2' })
      .expect(201);
    await client.get('/api/budgets').expect(200);
  });

  it('o que foi criado no teste continua utilizável depois de cair no Grátis', async () => {
    const { user, client } = await quickUser(ctx, 'trial-then-free');
    await setStatus(user.id, 'TRIALING');
    const ids: string[] = [];
    for (const name of ['A', 'B', 'C']) {
      ids.push(
        data<{ id: string }>(
          await client
            .post('/api/accounts')
            .send({ ...ACCOUNT, name })
            .expect(201),
        ).id,
      );
    }
    await setStatus(user.id, 'FREE');

    await client.get(`/api/accounts/${ids[2]}`).expect(200);
    await client.patch(`/api/accounts/${ids[2]}`).send({ name: 'C renomeada' }).expect(200);
    expectLimit(
      await client
        .post('/api/accounts')
        .send({ ...ACCOUNT, name: 'D' })
        .expect(403),
      'accounts',
    );
  });
});
