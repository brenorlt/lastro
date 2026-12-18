"use client";

import { ArrowRight, CalendarClock, Compass, Shield, TrendingUp, Wallet, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { NetWorthHero } from "@/components/finance/net-worth-hero";
import { StatTile } from "@/components/finance/stat-tile";
import { IconButton } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardNoticeIcon, Skeleton } from "@/components/ui/primitives";
import { Progress } from "@/components/ui/progress";
import { ErrorState } from "@/components/ui/states";
import { MonthNavigator } from "@/features/transactions/components/filters-bar";
import { cn } from "@/lib/cn";
import { currentMonth, type MonthRef } from "@/lib/dates";
import { userMessage } from "@/services/api-error";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useAccounts } from "@/features/accounts/api";
import { useBudgets } from "@/features/budgets/api";
import { useBillingStatus } from "@/features/billing/api";
import { hasFullAccess } from "@/features/billing/plan";
import { useDashboard, useMarketInsights } from "../api";
import { useConnections } from "@/features/connect/api";
import { AttentionCard, attentionItems, ClaudePromo, GettingStarted, MonthSummary, setupProgress, type SetupState } from "./dashboard-panels";
import { CashflowChart, GoalsCard, InsightsCard, NetWorthChart, RecentCard, SpendingChart, UpcomingCard } from "./dashboard-sections";
import { InsightTicker } from "./insight-ticker";

const ym = ({ year, month }: MonthRef) => `${year}-${String(month + 1).padStart(2, "0")}`;

function greeting(name: string) {
  const h = new Date().getHours();
  const first = name.split(" ")[0] ?? "";
  return `${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, ${first}`;
}

/* Mesma grade e mesmos cards do painel carregado, para nada pular quando os dados chegam. */
function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando painel" className="space-y-4">
      <div className="grid gap-10 pb-6 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <Skeleton className="h-3 w-36" />
          <Skeleton className="mt-3 h-12 w-64 sm:h-[60px] sm:w-80" />
          <Skeleton className="mt-8 h-px w-full max-w-xl" />
          <div className="mt-3 flex max-w-xl justify-between"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-24" /></div>
        </div>
        <MonthSummarySkeleton />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile.Skeleton footer="link" />
        <StatTile.Skeleton footer="link" />
        {/* Reserva configurada: barra + frase. É o rodapé mais alto e define a altura da linha. */}
        <StatTile.Skeleton footer="progress" />
        <StatTile.Skeleton footer="text" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card.Skeleton rows={2} />
        <Card.Skeleton rows={2} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} padding="lg" className="space-y-4">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-48 w-full rounded-md" />
          </Card>
        ))}
      </div>
    </div>
  );
}

/* Forma do MonthSummary: título, frase de duas linhas, Entrou/Saiu, barra e o “Sobrou”. */
function MonthSummarySkeleton() {
  return (
    <Card padding="lg" className="flex flex-col">
      <div className="flex h-5 items-center"><Skeleton className="h-3.5 w-32" /></div>
      <div className="mt-1 flex h-10 flex-col justify-around"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-2/5" /></div>
      <div className="mt-5 space-y-2.5">
        {[0, 1].map((i) => (
          <div key={i} className="flex h-[21px] items-center justify-between"><Skeleton className="h-3 w-16" /><Skeleton className="h-3 w-24" /></div>
        ))}
      </div>
      <Skeleton className="mt-3 h-2 w-full rounded-full" />
      <div className="mt-5 flex h-[49px] items-end justify-between border-t border-line pt-4">
        <Skeleton className="mb-1.5 h-3.5 w-14" />
        <Skeleton className="h-7 w-32" />
      </div>
    </Card>
  );
}

export function DashboardView() {
  const user = useAuthStore((s) => s.user);
  const hidden = useUiStore((s) => s.privacyMode);
  const setupDismissed = useUiStore((s) => s.setupDismissed);
  const dismissSetup = useUiStore((s) => s.dismissSetup);
  const claudePromoDismissed = useUiStore((s) => s.claudePromoDismissed);
  const dismissClaudePromo = useUiStore((s) => s.dismissClaudePromo);
  const onboardingInviteDismissed = useUiStore((s) => s.onboardingInviteDismissed);
  const dismissOnboardingInvite = useUiStore((s) => s.dismissOnboardingInvite);
  const connections = useConnections();
  const [month, setMonth] = useState<MonthRef>(currentMonth);
  const query = useDashboard(ym(month));
  const market = useMarketInsights();
  // Orçamento é do plano pago: no Grátis o painel nem pede (evita o 403 PLAN_REQUIRED e o modal).
  const billing = useBillingStatus();
  const canUseBudgets = hasFullAccess(billing.data?.status);
  const budgets = useBudgets(ym(month), { enabled: canUseBudgets });
  const accounts = useAccounts("ACTIVE");
  const d = query.data;
  // A cascata só roda quando os dados chegam depois do esqueleto. Voltando ao painel com o cache
  // pronto, ele aparece direto; trocar de mês mantém os dados anteriores e não re-anima.
  const [reveal, setReveal] = useState(false);
  if (query.isPending && !reveal) setReveal(true);
  const isCurrentMonth = ym(month) === ym(currentMonth());

  const budgetList = budgets.data?.data ?? [];
  const setup: SetupState | null =
    d && accounts.data && (budgets.data || !canUseBudgets)
      ? {
          hasAccount: accounts.data.data.length > 0,
          hasTransactions: d.recent.length > 0 || d.upcoming.length > 0,
          hasBudget: budgetList.length > 0,
          hasGoal: d.goals.length > 0,
          hasReserve: d.emergencyFund !== null,
        }
      : null;
  // Sem conta e sem lançamento o painel só teria zeros: mostra o caminho em vez de gráficos vazios.
  const empty = setup !== null && !setup.hasAccount && !setup.hasTransactions;
  const showSetup = setup !== null && !setupProgress(setup).complete && (empty || !setupDismissed);
  // Um convite por vez: o do Claude só aparece quando os primeiros passos já não estão na tela.
  const showClaudePromo = setup !== null && !empty && !showSetup && !claudePromoDismissed && connections.data?.length === 0;

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-3">{user ? greeting(user.name) : ""}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Painel</h1>
        </div>
        {!empty && (
          <div data-tour="month" className="self-start sm:self-auto">
            <MonthNavigator value={month} onChange={setMonth} />
          </div>
        )}
      </div>

      {/* O onboarding é opcional: quem pulou pode fazê-lo por aqui, ou fechar o convite de vez. */}
      {user && !user.onboardingCompleted && !onboardingInviteDismissed && (
        <Card tone="notice" padding="lg" className="mb-8 flex flex-col gap-4 pr-12 sm:flex-row sm:items-center sm:justify-between sm:pr-14">
          <div className="flex items-start gap-4">
            <CardNoticeIcon icon={Compass} />
            <div>
              <p className="text-sm font-medium text-ink">Monte sua primeira visão financeira</p>
              <p className="text-sm text-ink-2">Sete perguntas rápidas e o Lastro calcula patrimônio, reserva ideal e sua primeira meta.</p>
            </div>
          </div>
          <Link href="/onboarding" className={buttonVariants({ className: "shrink-0" })}>Começar <ArrowRight aria-hidden /></Link>
          <IconButton label="Fechar convite" size="icon-sm" onClick={dismissOnboardingInvite} className="absolute right-3 top-3">
            <X />
          </IconButton>
        </Card>
      )}

      {showSetup && <GettingStarted state={setup} onDismiss={empty ? undefined : dismissSetup} />}
      {showClaudePromo && <ClaudePromo onDismiss={dismissClaudePromo} />}

      {query.isPending ? (
        <DashboardSkeleton />
      ) : query.isError || !d ? (
        <Card><ErrorState description={userMessage(query.error)} onRetry={() => void query.refetch()} /></Card>
      ) : empty ? (
        <InsightTicker personal={[]} market={market.data?.insights ?? []} title="Mercado hoje" subtitle="câmbio, cripto e bolsa" />
      ) : (
        <div data-reveal={reveal || undefined} className={cn("space-y-4 transition-opacity", query.isFetching && "opacity-70")}>
          {/* 1. A resposta principal: quanto eu tenho e como está o mês. */}
          <div className="grid gap-10 pb-6 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div data-tour="net-worth" className="reveal-step">
              <NetWorthHero
                netWorth={d.netWorth.current}
                hidden={hidden}
                assets={d.netWorth.assets}
                liabilities={d.netWorth.liabilities}
                change={d.netWorth.change12m ?? undefined}
              />
            </div>
            <MonthSummary flow={d.flow} hidden={hidden} isCurrentMonth={isCurrentMonth} className="reveal-step [--step:1]" />
          </div>

          {/* 2. Onde o dinheiro está. */}
          <div data-tour="stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile className="reveal-step [--step:2]" label="Saldo em contas" value={d.cash.available} icon={Wallet} explainer="Soma das contas correntes, digitais, poupança e carteiras incluídas no patrimônio. Não inclui investimentos." footer={<TileLink href="/contas">Ver contas</TileLink>} />
            <StatTile className="reveal-step [--step:3]" label="Investimentos" value={d.investments.total} icon={TrendingUp} explainer="Valor atual da sua carteira de investimentos." footer={<TileLink href="/investimentos">Ver carteira</TileLink>} />
            <StatTile
              className="reveal-step [--step:4]"
              label="Reserva de emergência"
              value={d.emergencyFund?.current ?? 0}
              icon={Shield}
              explainer="Dinheiro guardado para imprevistos. O ideal é cobrir de 6 a 12 meses do seu custo de vida."
              footer={
                d.emergencyFund ? (
                  <div className="space-y-1.5">
                    <Progress value={d.emergencyFund.progress ?? 0} tone="brass" size="sm" label="Progresso da reserva" />
                    <p className="num text-2xs text-ink-3">
                      {d.emergencyFund.coverageMonths !== null ? `Cobre ${formatMonths(d.emergencyFund.coverageMonths)} de ${d.emergencyFund.targetMonths}` : `Meta: ${d.emergencyFund.targetMonths} meses`}
                    </p>
                  </div>
                ) : (
                  <TileLink href="/reserva">Configurar reserva</TileLink>
                )
              }
            />
            <StatTile
              className="reveal-step [--step:5]"
              label="A pagar em 30 dias"
              value={d.commitments.next30Days}
              icon={CalendarClock}
              explainer="Lançamentos pendentes dos próximos 30 dias mais parcelas mensais de dívidas."
              footer={<p className="text-2xs text-ink-3">{d.commitments.pendingCount} {d.commitments.pendingCount === 1 ? "lançamento pendente" : "lançamentos pendentes"}</p>}
            />
          </div>

          {/* 3. O que fazer agora e o que os números dizem. */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <AttentionCard items={attentionItems(d, budgetList)} hidden={hidden} className="reveal-step [--step:6]" />
            <div data-tour="insights" className="reveal-step min-w-0 [--step:7]">
              <InsightsCard insights={d.insights} />
            </div>
          </div>

          {/* 4. Tendências. */}
          <div className="reveal-step grid gap-4 lg:grid-cols-3 [--step:8]">
            <NetWorthChart data={d} />
            <SpendingChart data={d} />
            <CashflowChart data={d} />
            <GoalsCard goals={d.goals} />
            <div className="grid gap-4 lg:col-span-3 lg:grid-cols-2">
              <UpcomingCard data={d} />
              <RecentCard data={d} />
            </div>
          </div>

          <InsightTicker personal={[]} market={market.data?.insights ?? []} title="Mercado hoje" subtitle="câmbio, cripto e bolsa" className="reveal-step pt-6 [--step:9]" />
        </div>
      )}
    </>
  );
}

function TileLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-2xs font-medium text-ink-3 hover:text-ink">
      {children} <ArrowRight className="size-3" aria-hidden />
    </Link>
  );
}

function formatMonths(n: number) {
  const v = Math.round(n * 10) / 10;
  return `${v.toLocaleString("pt-BR")} ${v === 1 ? "mês" : "meses"}`;
}
