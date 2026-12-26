import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { quickUser } from './support/http.js';
import { createTestApp, type TestContext } from './support/test-app.js';

const path = '/api/admin/mcp';
const keys = path + '/keys';

describe('MCP administrativo', () => {
  let ctx: TestContext;
  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => {
    await ctx.cleanup();
  });

  it('isola credenciais, restringe métricas e revoga o acesso', async () => {
    const { user, client } = await quickUser(ctx, 'admin-mcp');
    const regular = await quickUser(ctx, 'regular-mcp');
    await client.post(keys).expect(403);
    const role = (role: 'ADMIN' | 'USER') =>
      ctx.prisma.user.update({ where: { id: user.id }, data: { role } });
    await role('ADMIN');
    const issued = await client.post(keys).expect(201);
    const { token, id } = (issued.body as { data: { token: string; id: string } }).data;
    expect((await client.get(keys).expect(200)).text).not.toContain(token);
    const call = (method = 'tools/list', params = {}, key = token, endpoint = path) =>
      request(ctx.http)
        .post(endpoint)
        .set('Authorization', 'Bearer ' + key)
        .set('Accept', 'application/json, text/event-stream')
        .send({ jsonrpc: '2.0', id: 1, method, params });
    await call('tools/list', {}, token, '/api/mcp').expect(401);
    await call('tools/list', {}, 'lst_at_invalid').expect(401);
    await call().set('Origin', 'https://invalid.example').expect(403);
    const list = await call().expect(200);
    const tools = (list.body as { result: { tools: { name: string }[] } }).result.tools;
    expect(tools.map((t) => t.name).sort()).toEqual(['acessos', 'funil']);
    const run = (name: string, args: object) =>
      call('tools/call', { name, arguments: args }).expect(200);
    const funnel = await run('funil', {});
    expect(funnel.text).toContain('signupToPaidPercent');
    expect(funnel.text).not.toContain(regular.user.email);
    expect(funnel.text).not.toContain(regular.user.id);
    expect((await run('acessos', { days: 7 })).text).toContain('activeAccounts');
    expect((await run('funil', { days: 8 })).text).toContain('isError');
    await role('USER');
    await call().expect(401);
    await role('ADMIN');
    await call().expect(200);
    const second = await client.post(keys).expect(201);
    const other = (second.body as { data: { id: string; token: string } }).data;
    await ctx.prisma.appToken.updateMany({
      where: { connectionId: other.id },
      data: { expiresAt: new Date(0) },
    });
    await call('tools/list', {}, other.token).expect(401);
    expect((await client.get(keys).expect(200)).text).not.toContain(other.id);
    await client.delete(keys + '/' + id).expect(204);
    await call().expect(401);
  });
});
