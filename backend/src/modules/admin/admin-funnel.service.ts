import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import {
  type AdminFunnelDto,
  FUNNEL_USER_STEPS,
  type FunnelSourceDto,
  type FunnelUserDto,
  type FunnelUserStep,
} from './dto/admin.dto.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const USERS_LIMIT = 50;

type UserRow = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  onboardingCompletedAt: Date | null;
};

/** Quais passos cada conta já deu (fora "signed_up", que toda conta da janela tem). */
interface UserSignals {
  transactions: Set<string>;
  imports: Set<string>;
  returned: Set<string>;
  checkout: Set<string>;
  paid: Set<string>;
}

function stepsDone(user: UserRow, s: UserSignals): FunnelUserStep[] {
  const has: Record<FunnelUserStep, boolean> = {
    signed_up: true,
    onboarding: user.onboardingCompletedAt !== null,
    first_transaction: s.transactions.has(user.id),
    first_import: s.imports.has(user.id),
    returned: s.returned.has(user.id),
    checkout: s.checkout.has(user.id),
    paid: s.paid.has(user.id),
  };
  return FUNNEL_USER_STEPS.filter((step) => has[step]);
}

/** Último passo da sequência sem buracos, e o primeiro que falta depois dele. */
export function progressOf(done: FunnelUserStep[]): {
  reached: FunnelUserStep;
  next: FunnelUserStep | null;
} {
  const doneSet = new Set(done);
  const firstMissing = FUNNEL_USER_STEPS.findIndex((step) => !doneSet.has(step));
  if (firstMissing === -1) return { reached: 'paid', next: null };
  return {
    reached: FUNNEL_USER_STEPS[Math.max(0, firstMissing - 1)],
    next: FUNNEL_USER_STEPS[firstMissing],
  };
}

@Injectable()
export class AdminFunnelService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Funil dos últimos `days` dias. O topo (visitas, cadastro aberto e iniciado) conta eventos
   * anônimos da janela. Dali para baixo, a base são as contas criadas na janela (sem admins nem
   * contas excluídas), e cada passo conta quantas delas já o deram, a qualquer momento.
   */
  async funnel(days: number): Promise<AdminFunnelDto> {
    const since = new Date(Date.now() - days * DAY_MS);
    const inWindow = { createdAt: { gte: since } };

    const [eventCounts, sourceRows, firstEvent, users] = await Promise.all([
      this.prisma.funnelEvent.groupBy({ by: ['name'], where: inWindow, _count: { _all: true } }),
      this.prisma.funnelEvent.groupBy({
        by: ['source', 'name'],
        where: { ...inWindow, name: { in: ['LANDING_VIEW', 'SIGNUP'] } },
        _count: { _all: true },
      }),
      this.prisma.funnelEvent.findFirst({
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      }),
      this.prisma.user.findMany({
        where: { ...inWindow, deletedAt: null, role: 'USER' },
        select: { id: true, name: true, email: true, createdAt: true, onboardingCompletedAt: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const signals = await this.signalsFor(users);
    const doneByUser = users.map((user) => ({ user, done: stepsDone(user, signals) }));
    const countStep = (step: FunnelUserStep) =>
      doneByUser.filter((u) => u.done.includes(step)).length;
    const eventCount = (name: string) => eventCounts.find((e) => e.name === name)?._count._all ?? 0;

    return {
      days,
      since: since.toISOString(),
      visitsTrackedSince: firstEvent?.createdAt.toISOString() ?? null,
      steps: [
        { key: 'landing_view', count: eventCount('LANDING_VIEW'), basis: 'visits' },
        { key: 'signup_view', count: eventCount('SIGNUP_VIEW'), basis: 'visits' },
        { key: 'signup_start', count: eventCount('SIGNUP_START'), basis: 'visits' },
        ...FUNNEL_USER_STEPS.map((key) => ({
          key,
          count: countStep(key),
          basis: 'users' as const,
        })),
      ],
      sources: buildSources(sourceRows),
      users: doneByUser.slice(0, USERS_LIMIT).map(({ user, done }): FunnelUserDto => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        done,
        ...progressOf(done),
      })),
    };
  }

  private async signalsFor(users: UserRow[]): Promise<UserSignals> {
    const ids = users.map((u) => u.id);
    const empty = {
      transactions: new Set<string>(),
      imports: new Set<string>(),
      returned: new Set<string>(),
      checkout: new Set<string>(),
      paid: new Set<string>(),
    };
    if (!ids.length) return empty;
    const forUsers = { userId: { in: ids } };

    const [transactions, imports, sessions, connections, payments] = await Promise.all([
      this.prisma.transaction.groupBy({ by: ['userId'], where: forUsers }),
      this.prisma.importBatch.groupBy({ by: ['userId'], where: forUsers }),
      this.prisma.session.groupBy({
        by: ['userId'],
        where: forUsers,
        _max: { createdAt: true, lastUsedAt: true },
      }),
      this.prisma.appConnection.groupBy({
        by: ['userId'],
        where: forUsers,
        _max: { lastUsedAt: true },
      }),
      this.prisma.payment.groupBy({ by: ['userId', 'status'], where: forUsers }),
    ]);

    // "Voltou em outro dia": alguma sessão aberta ou usada 24 h depois do cadastro, ou uso do
    // conector (Claude/Codex) nesse prazo. Sessões vencidas são apagadas pela limpeza, então quem
    // voltou uma vez e sumiu por mais de 60 dias pode deixar de contar.
    const createdAt = new Map(users.map((u) => [u.id, u.createdAt.getTime()]));
    const returned = new Set<string>();
    const markIfLater = (userId: string, ...dates: (Date | null)[]) => {
      const cutoff = (createdAt.get(userId) ?? Infinity) + DAY_MS;
      if (dates.some((d) => d && d.getTime() >= cutoff)) returned.add(userId);
    };
    for (const s of sessions) markIfLater(s.userId, s._max.createdAt, s._max.lastUsedAt);
    for (const c of connections) markIfLater(c.userId, c._max.lastUsedAt);

    return {
      transactions: new Set(transactions.map((t) => t.userId)),
      imports: new Set(imports.map((i) => i.userId)),
      returned,
      checkout: new Set(payments.map((p) => p.userId)),
      paid: new Set(payments.filter((p) => p.status === 'PAID').map((p) => p.userId)),
    };
  }
}

function buildSources(
  rows: { source: string; name: string; _count: { _all: number } }[],
): FunnelSourceDto[] {
  const bySource = new Map<string, FunnelSourceDto>();
  for (const row of rows) {
    const entry = bySource.get(row.source) ?? { source: row.source, visits: 0, signups: 0 };
    if (row.name === 'LANDING_VIEW') entry.visits += row._count._all;
    else entry.signups += row._count._all;
    bySource.set(row.source, entry);
  }
  return [...bySource.values()].sort((a, b) => b.visits - a.visits || b.signups - a.signups);
}
