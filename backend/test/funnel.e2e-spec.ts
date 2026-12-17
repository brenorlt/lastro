import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { type AuthedClient, type ErrorBody, quickUser } from './support/http.js';
import { createTestApp, type TestContext, TRUSTED_ORIGIN } from './support/test-app.js';

interface FunnelUser {
  id: string;
  reached: string;
  next: string | null;
  done: string[];
}
interface FunnelBody {
  days: number;
  steps: { key: string; count: number; basis: string }[];
  sources: { source: string; visits: number; signups: number }[];
  users: FunnelUser[];
}

const data = <T>(res: { body: unknown }) => (res.body as { data: T }).data;

describe('Funil (e2e)', () => {
  let ctx: TestContext;
  let admin: AuthedClient;
  /** Origem única desta execução: separa os eventos do teste dos do banco de dev e permite apagá-los. */
  let source: string;

  const track = (body: object, origin = TRUSTED_ORIGIN) =>
    request(ctx.http)
      .post('/api/funnel/events')
      .set('Origin', origin)
      .set('X-Forwarded-For', ctx.ip())
      .send(body);

  beforeAll(async () => {
    ctx = await createTestApp();
    source = `${ctx.emailPrefix}src`;
    const { user, client } = await quickUser(ctx, 'funnel-admin');
    await ctx.prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
    admin = client;
  });

  afterAll(async () => {
    await ctx.prisma.funnelEvent.deleteMany({ where: { source: { startsWith: ctx.emailPrefix } } });
    await ctx.cleanup();
  });

  describe('POST /funnel/events (público)', () => {
    it('grava o passo sem login, só com nome, origem e hora', async () => {
      const res = await track({ name: 'LANDING_VIEW', source });
      expect(res.status).toBe(204);

      const rows = await ctx.prisma.funnelEvent.findMany({ where: { source } });
      expect(rows).toHaveLength(1);
      expect(Object.keys(rows[0]).sort()).toEqual(['createdAt', 'id', 'name', 'source']);
    });

    it('normaliza a origem: subdomínio de rede social vira o nome da rede, vazio vira "direto"', async () => {
      const { normalizeSource } = await import('../src/modules/funnel/funnel-source.js');
      expect(normalizeSource('L.Instagram.com')).toBe('instagram');
      expect(normalizeSource('t.co')).toBe('x');
      expect(normalizeSource('www.Google.com.br')).toBe('google');
      expect(normalizeSource('  ')).toBe('direto');
      expect(normalizeSource(undefined)).toBe('direto');
      expect(normalizeSource('Newsletter <b>')).toBe('newsletterb');
    });

    it('recusa passo desconhecido e envio de outro site', async () => {
      const invalid = await track({ name: 'PURCHASE', source });
      expect(invalid.status).toBe(400);
      expect((invalid.body as ErrorBody).code).toBe('VALIDATION_ERROR');

      const foreign = await track({ name: 'LANDING_VIEW', source }, 'https://evil.example');
      expect(foreign.status).toBe(403);
      expect((foreign.body as ErrorBody).code).toBe('CSRF_REJECTED');
    });
  });

  describe('GET /admin/funnel', () => {
    it('só admin acessa', async () => {
      const { client } = await quickUser(ctx, 'funnel-user');
      const res = await client.get('/api/admin/funnel');
      expect(res.status).toBe(403);
    });

    it('valida a janela', async () => {
      const res = await admin.get('/api/admin/funnel?days=12');
      expect(res.status).toBe(400);
    });

    it('mostra visitas por origem e onde cada conta parou', async () => {
      await track({ name: 'SIGNUP', source });
      const fresh = await ctx.createVerifiedUser('funnel-fresh');
      const onboarded = await ctx.createVerifiedUser('funnel-onboarded');
      await ctx.prisma.user.update({
        where: { id: onboarded.id },
        data: { onboardingCompletedAt: new Date() },
      });
      // Importou sem ter concluído o onboarding: o passo conta, mas a sequência para antes.
      const skipped = await ctx.createVerifiedUser('funnel-skipped');
      await ctx.prisma.importBatch.create({ data: { userId: skipped.id, created: 3, skipped: 0 } });

      const res = await admin.get('/api/admin/funnel?days=7');
      expect(res.status).toBe(200);
      const body = data<FunnelBody>(res);

      expect(body.days).toBe(7);
      expect(body.steps.map((s) => s.key)).toEqual([
        'landing_view',
        'signup_view',
        'signup_start',
        'signed_up',
        'onboarding',
        'first_transaction',
        'first_import',
        'returned',
        'checkout',
        'paid',
      ]);
      expect(body.sources.find((s) => s.source === source)).toEqual({
        source,
        visits: 1,
        signups: 1,
      });

      const byId = new Map(body.users.map((u) => [u.id, u]));
      expect(byId.get(fresh.id)).toMatchObject({ reached: 'signed_up', next: 'onboarding' });
      expect(byId.get(onboarded.id)).toMatchObject({
        reached: 'onboarding',
        next: 'first_transaction',
      });
      expect(byId.get(skipped.id)).toMatchObject({
        reached: 'signed_up',
        next: 'onboarding',
        done: ['signed_up', 'first_import'],
      });
      // Admins ficam fora do funil.
      const adminUser = await ctx.prisma.user.findFirst({
        where: { email: ctx.email('funnel-admin') },
      });
      expect(byId.has(adminUser!.id)).toBe(false);
    });
  });
});
