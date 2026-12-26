import { Injectable } from '@nestjs/common';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { generateSecret, sha256 } from '../../auth/tokens/token.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { AdminFunnelService } from './admin-funnel.service.js';
import { FUNNEL_WINDOWS } from './dto/admin.dto.js';

const SCOPE = 'admin:analytics:read';
const PREFIX = 'lst_admin_';
const DAY = 86_400_000;
const CLIENT_ID = 'ce2c1fa9-29bc-43e4-a6a7-27aaa8ffc795';
const inputSchema = z.strictObject({ days: z.literal(FUNNEL_WINDOWS).default(30) });

@Injectable()
export class AdminMcpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly funnel: AdminFunnelService,
  ) {}

  async issue(userId: string) {
    const token = PREFIX + generateSecret();
    const expiresAt = new Date(Date.now() + 90 * DAY);
    const { id } = await this.prisma.appConnection.create({
      data: {
        user: { connect: { id: userId, role: 'ADMIN', deletedAt: null } },
        scope: SCOPE,
        client: {
          connectOrCreate: {
            where: { id: CLIENT_ID },
            create: { id: CLIENT_ID, name: 'Lastro Admin · Métricas', redirectUris: [] },
          },
        },
        tokens: { create: { kind: 'ACCESS', tokenHash: sha256(token), expiresAt } },
      },
      select: { id: true },
    });
    return { id, token, expiresAt };
  }

  async keys(userId: string) {
    const active = { kind: 'ACCESS' as const, expiresAt: { gt: new Date() } };
    const rows = await this.prisma.appConnection.findMany({
      where: { userId, scope: SCOPE, revokedAt: null, tokens: { some: active } },
      select: {
        id: true,
        lastUsedAt: true,
        tokens: { where: active, select: { expiresAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(({ tokens, ...key }) => ({ ...key, expiresAt: tokens[0].expiresAt }));
  }

  async revoke(userId: string, id: string) {
    await this.prisma.appConnection.updateMany({
      where: { id, userId, scope: SCOPE, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async authenticate(header?: string) {
    const raw = /^Bearer (\S+)$/i.exec(header ?? '')?.[1];
    if (!raw?.startsWith(PREFIX)) return false;
    const result = await this.prisma.appConnection.updateMany({
      where: {
        scope: SCOPE,
        revokedAt: null,
        user: { role: 'ADMIN', deletedAt: null },
        tokens: { some: { tokenHash: sha256(raw), kind: 'ACCESS', expiresAt: { gt: new Date() } } },
      },
      data: { lastUsedAt: new Date() },
    });
    return result.count === 1;
  }

  private async activity(days: number) {
    const since = new Date(Date.now() - days * DAY);
    const user = { role: 'USER' as const, deletedAt: null };
    const [sessions, apps, visits, latest] = await Promise.all([
      this.prisma.session.groupBy({
        by: ['userId'],
        where: { user, OR: [{ createdAt: { gte: since } }, { lastUsedAt: { gte: since } }] },
      }),
      this.prisma.appConnection.groupBy({
        by: ['userId'],
        where: { user, scope: { not: SCOPE }, lastUsedAt: { gte: since } },
      }),
      this.prisma.funnelEvent.count({ where: { name: 'LANDING_VIEW', createdAt: { gte: since } } }),
      this.prisma.funnelEvent.findFirst({
        where: { name: 'LANDING_VIEW' },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      }),
    ]);
    return {
      days,
      since,
      visits,
      lastLandingView: latest?.createdAt ?? null,
      sessionAccounts: sessions.length,
      connectedAppAccounts: apps.length,
      activeAccounts: new Set([...sessions, ...apps].map((row) => row.userId)).size,
    };
  }

  createServer() {
    const server = new McpServer({ name: 'lastro-admin', version: '1.0.0' });
    const register = (
      name: string,
      description: string,
      run: (days: number) => Promise<unknown>,
    ) => {
      server.registerTool(
        name,
        { description, inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } },
        async ({ days }) => {
          try {
            return { content: [{ type: 'text', text: JSON.stringify(await run(days)) }] };
          } catch {
            return {
              isError: true,
              content: [{ type: 'text', text: 'Falha ao consultar métricas.' }],
            };
          }
        },
      );
    };
    register(
      'acessos',
      'Visitas registradas na landing, última visita conhecida e contas únicas com sessão criada ou renovada ou uso de app conectado. Exclui admins e contas removidas da contagem de contas. Sessões antigas podem ter sido expurgadas.',
      (days) => this.activity(days),
    );
    register(
      'funil',
      'Eventos anônimos e etapas das contas criadas no período. Etapas independentes, importação opcional. Origens contam eventos de cadastro, não contas verificadas.',
      async (days) => {
        const { since, visitsTrackedSince, steps, sources } = await this.funnel.funnel(days);
        const signups = steps.find((step) => step.key === 'signed_up')?.count ?? 0;
        const paid = steps.find((step) => step.key === 'paid')?.count ?? 0;
        return {
          days,
          since,
          visitsTrackedSince,
          steps,
          signupToPaidPercent: signups ? (100 * paid) / signups : null,
          sources: sources.slice(0, 30),
          omittedSources: Math.max(0, sources.length - 30),
        };
      },
    );
    return server;
  }
}
