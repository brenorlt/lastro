"use client";

import { Globe, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge, Card, CardBody, CardHeader, Skeleton } from "@/components/ui/primitives";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { userMessage } from "@/services/api-error";
import {
  type AdminFunnel,
  FUNNEL_STEP_LABEL,
  FUNNEL_USER_STEPS,
  type FunnelStep,
  type FunnelUser,
  type FunnelWindow,
} from "@/types/admin";
import { AdminMcp } from "./admin-mcp";
import { useAdminFunnel } from "../api";

const WINDOWS: FunnelWindow[] = [7, 30, 90];

/** Passo opcional: quem lança à mão não precisa importar, então não é "perda" e não entra na sequência. */
const OPTIONAL_STEPS = new Set<FunnelStep["key"]>(["first_import"]);

function percent(part: number, whole: number): string {
  if (whole <= 0) return "—";
  return `${Math.round((part / whole) * 100)}%`;
}

/** Índice do passo anterior que conta na sequência (pula os opcionais). */
function previousIndex(steps: FunnelStep[], i: number): number {
  for (let j = i - 1; j >= 0; j--) if (!OPTIONAL_STEPS.has(steps[j].key)) return j;
  return -1;
}

/** Onde mais gente se perde, em número de pessoas (com poucos dados, % engana). */
function biggestDrop(steps: FunnelStep[]): { from: FunnelStep; to: FunnelStep; lost: number } | null {
  let best: { from: FunnelStep; to: FunnelStep; lost: number } | null = null;
  steps.forEach((step, i) => {
    if (OPTIONAL_STEPS.has(step.key)) return;
    const prev = steps[previousIndex(steps, i)];
    if (!prev || prev.count <= 0) return;
    const lost = prev.count - step.count;
    if (lost > 0 && (!best || lost > best.lost)) best = { from: prev, to: step, lost };
  });
  return best;
}

function StepRow({
  step,
  base,
  prev,
  isDrop,
}: {
  step: FunnelStep;
  base: number;
  prev: FunnelStep | undefined;
  isDrop: boolean;
}) {
  const optional = OPTIONAL_STEPS.has(step.key);
  const width = base > 0 ? Math.max(step.count > 0 ? 2 : 0, (step.count / base) * 100) : 0;
  return (
    <li className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 sm:grid-cols-[13rem_1fr_3.5rem_7rem]">
      <span className={cn("truncate text-sm", optional ? "text-ink-3" : "text-ink-2")}>
        {FUNNEL_STEP_LABEL[step.key]}
        {optional && <span className="text-xs"> (opcional)</span>}
      </span>
      <span className="h-2.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden>
        <span
          className={cn("block h-full rounded-full", isDrop ? "bg-warning" : optional ? "bg-ink-3/40" : "bg-accent")}
          style={{ width: `${width}%` }}
        />
      </span>
      <span className="num text-right text-sm font-medium text-ink">{step.count}</span>
      <span className="hidden items-center justify-end gap-1.5 text-right text-xs text-ink-3 sm:flex">
        {isDrop && <Badge tone="warning">Maior perda</Badge>}
        {!isDrop && prev && prev.count > 0 && <span>{percent(step.count, prev.count)} do anterior</span>}
      </span>
    </li>
  );
}

function FunnelCard({ data }: { data: AdminFunnel }) {
  const steps = data.steps;
  const drop = biggestDrop(steps);
  const visitSteps = steps.filter((s) => s.basis === "visits");
  const userSteps = steps.filter((s) => s.basis === "users");
  const visitBase = visitSteps[0]?.count ?? 0;
  const userBase = userSteps[0]?.count ?? 0;
  const trackedLate = !data.visitsTrackedSince || data.visitsTrackedSince > data.since;

  const renderGroup = (group: FunnelStep[], base: number) => (
    <ol className="space-y-3">
      {group.map((step) => {
        const i = steps.indexOf(step);
        const prev = i > 0 ? steps[OPTIONAL_STEPS.has(step.key) ? i - 1 : previousIndex(steps, i)] : undefined;
        return <StepRow key={step.key} step={step} base={base} prev={prev} isDrop={drop?.to.key === step.key} />;
      })}
    </ol>
  );

  return (
    <Card>
      <CardHeader
        title="Onde as pessoas param"
        description={
          drop
            ? `A maior perda é de "${FUNNEL_STEP_LABEL[drop.from.key]}" para "${FUNNEL_STEP_LABEL[drop.to.key]}": ${drop.lost} de ${drop.from.count} não seguiram.`
            : "Ainda não há dados suficientes para apontar uma perda."
        }
      />
      <CardBody className="space-y-6">
        <section className="space-y-3">
          <h4 className="text-2xs font-medium uppercase tracking-wide text-ink-3">Antes do cadastro · visitas</h4>
          {renderGroup(visitSteps, visitBase)}
          {trackedLate && (
            <p className="text-xs text-ink-3">
              {data.visitsTrackedSince
                ? `As visitas são contadas desde ${formatDate(data.visitsTrackedSince)}.`
                : "Nenhuma visita contada ainda: a contagem começa na primeira visita com esta versão no ar."}
            </p>
          )}
        </section>
        <section className="space-y-3">
          <h4 className="text-2xs font-medium uppercase tracking-wide text-ink-3">
            Depois do cadastro · contas criadas nos últimos {data.days} dias
          </h4>
          {renderGroup(userSteps, userBase)}
        </section>
      </CardBody>
    </Card>
  );
}

function SourcesCard({ data }: { data: AdminFunnel }) {
  return (
    <Card>
      <CardHeader title="De onde vêm" description="utm_source do link ou o site que indicou. Sem origem conta como direto." />
      {data.sources.length === 0 ? (
        <EmptyState
          compact
          icon={Globe}
          title="Sem visitas na janela"
          description="Use links com ?utm_source= (ex.: ?utm_source=instagram) para saber qual canal traz gente."
        />
      ) : (
        <Table className="mt-2">
          <THead>
            <TR className="hover:bg-transparent">
              <TH>Origem</TH>
              <TH align="right">Visitas</TH>
              <TH align="right">Cadastros</TH>
              <TH align="right">Conversão</TH>
            </TR>
          </THead>
          <TBody>
            {data.sources.map((s) => (
              <TR key={s.source}>
                <TD className="font-medium">{s.source}</TD>
                <TD align="right">{s.visits}</TD>
                <TD align="right">{s.signups}</TD>
                <TD align="right" className="text-ink-2">
                  {percent(s.signups, s.visits)}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}

function Progress({ user }: { user: FunnelUser }) {
  const done = new Set(user.done);
  return (
    <span className="flex items-center gap-1" aria-label={`${user.done.length} de ${FUNNEL_USER_STEPS.length} passos`}>
      {FUNNEL_USER_STEPS.map((step) => (
        <span
          key={step}
          title={`${FUNNEL_STEP_LABEL[step]}: ${done.has(step) ? "feito" : "ainda não"}`}
          className={cn("size-2.5 rounded-full", done.has(step) ? "bg-accent" : "bg-surface-sunken ring-1 ring-line ring-inset")}
        />
      ))}
    </span>
  );
}

function UsersCard({ data }: { data: AdminFunnel }) {
  return (
    <Card>
      <CardHeader
        title="Quem parou onde"
        description="Cada conta criada na janela e o primeiro passo que ela ainda não deu. Com poucos usuários, vale chamar cada um."
      />
      {data.users.length === 0 ? (
        <EmptyState
          compact
          icon={UserRound}
          title={`Nenhuma conta nos últimos ${data.days} dias`}
          description="Quando alguém se cadastrar, aparece aqui com o passo em que parou."
        />
      ) : (
        <Table className="mt-2">
          <THead>
            <TR className="hover:bg-transparent">
              <TH>Pessoa</TH>
              <TH>Cadastro</TH>
              <TH>Progresso</TH>
              <TH>Parou antes de</TH>
            </TR>
          </THead>
          <TBody>
            {data.users.map((u) => (
              <TR key={u.id}>
                <TD>
                  <Link href={`/admin/usuarios/${u.id}`} className="block min-w-0 hover:underline">
                    <p className="truncate font-medium text-ink">{u.name}</p>
                    <p className="truncate text-xs text-ink-3">{u.email}</p>
                  </Link>
                </TD>
                <TD className="text-ink-2">{formatDate(u.createdAt, "short")}</TD>
                <TD>
                  <Progress user={u} />
                </TD>
                <TD>
                  {u.next ? (
                    <Badge tone="warning">{FUNNEL_STEP_LABEL[u.next]}</Badge>
                  ) : (
                    <Badge tone="positive">Assinou</Badge>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}

export function FunnelView() {
  const [days, setDays] = useState<FunnelWindow>(30);
  const funnel = useAdminFunnel(days);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-ink">Funil</h1>
          <p className="text-sm text-ink-3">Da visita à assinatura: onde cada pessoa para.</p>
        </div>
        <Tabs value={String(days)} onValueChange={(v) => setDays(Number(v) as FunnelWindow)}>
          <TabsList aria-label="Período">
            {WINDOWS.map((w) => (
              <TabsTrigger key={w} value={String(w)}>
                {w} dias
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <AdminMcp />
      {funnel.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : funnel.isError || !funnel.data ? (
        <Card>
          <ErrorState description={userMessage(funnel.error)} onRetry={() => void funnel.refetch()} />
        </Card>
      ) : (
        <>
          <FunnelCard data={funnel.data} />
          <UsersCard data={funnel.data} />
          <SourcesCard data={funnel.data} />
        </>
      )}
    </div>
  );
}
