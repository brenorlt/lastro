import { CalendarClock, Check, CopyX, FileUp, Sparkles, Target } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

/*
 * Cenas do seletor de produto do hero. Server Components em HTML puro, montadas com as mesmas
 * prévias do bento e da seção de IA (remontagem, sem conteúdo novo). Todos os valores são
 * fictícios e cada cena traz o selo "Demonstração".
 */

/** Moldura de janela igual à do painel de demonstração. */
function MockFrame({ path, label, children }: { path: string; label: string; children: ReactNode }) {
  return (
    <Card className="ring-line flex h-full flex-col overflow-hidden shadow-lg ring-1" role="img" aria-label={label}>
      <div className="border-line bg-surface-sunken/50 flex items-center gap-1.5 border-b px-4 py-3">
        <span className="bg-line-strong size-2.5 rounded-full" />
        <span className="bg-line-strong size-2.5 rounded-full" />
        <span className="bg-line-strong size-2.5 rounded-full" />
        <span className="text-2xs text-ink-3 ml-3">lastrofinance.com/{path}</span>
        <Badge tone="outline" className="ml-auto">
          Demonstração
        </Badge>
      </div>
      <div className="flex-1 p-4 sm:p-8">{children}</div>
    </Card>
  );
}

const IMPORT_ROWS = [
  { d: "IFOOD *RESTAURANTE", c: "Alimentação", v: "−48,90" },
  { d: "UBER *TRIP", c: "Transporte", v: "−23,40" },
  { d: "PIX RECEBIDO", c: "Receita", v: "+1.200,00" },
  { d: "MERCADO PAGUE MENOS", c: "Mercado", v: "−312,75" },
  { d: "NETFLIX.COM", c: "Assinaturas", v: "−44,90" },
];

export function ExtratoScene() {
  return (
    <MockFrame
      path="importar"
      label="Demonstração da importação de extrato com valores fictícios: arquivo OFX lido, categorias sugeridas e duplicata apontada"
    >
      <div className="text-ink-2 border-line-strong flex items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm">
        <FileUp className="text-accent size-5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 truncate">extrato-setembro.ofx</span>
        <span className="text-positive shrink-0 text-xs font-medium">143 linhas lidas</span>
      </div>
      <ul className="mt-4 space-y-2">
        {IMPORT_ROWS.map((r) => (
          <li key={r.d} className="bg-surface-sunken flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs sm:text-sm">
            <span className="text-ink-2 min-w-0 flex-1 truncate font-mono text-[11px] sm:text-xs">{r.d}</span>
            <span className="bg-accent-soft text-accent hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] sm:flex">
              <Sparkles className="size-3" aria-hidden />
              {r.c}
            </span>
            <span className="num text-ink w-20 text-right">{r.v}</span>
          </li>
        ))}
      </ul>
      <p className="text-ink-2 bg-warning-soft mt-4 flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs">
        <CopyX className="text-warning size-4 shrink-0" aria-hidden />1 possível duplicata começa desmarcada: você
        decide se importa.
      </p>
    </MockFrame>
  );
}

const INSTALLMENTS = [
  { d: "Notebook", p: "4 de 10", v: "R$ 389,90" },
  { d: "Geladeira", p: "7 de 12", v: "R$ 245,00" },
  { d: "Curso de inglês", p: "2 de 6", v: "R$ 198,50" },
  { d: "Passagem aérea", p: "1 de 3", v: "R$ 312,80" },
];

export function CartoesScene() {
  return (
    <MockFrame
      path="cartoes"
      label="Demonstração de cartão de crédito com valores fictícios: fatura atual, limite disponível e parcelas em aberto"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="relative overflow-hidden rounded-xl bg-linear-to-br from-[#2f5f60] to-[#1b3a3c] p-5 text-white shadow-md ring-1 ring-white/10">
            <div className="flex items-center justify-between text-xs text-white/75">
              <span>Fatura atual · fecha dia 28</span>
              <span>•••• 4021</span>
            </div>
            <p className="num mt-4 text-3xl font-semibold">R$ 2.318,40</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-[46%] rounded-full bg-white/80" />
            </div>
            <p className="mt-2 text-xs text-white/75">Limite disponível R$ 2.681,60</p>
          </div>
          <p className="text-ink-2 mt-4 flex items-center gap-2 text-sm">
            <CalendarClock className="text-ink-3 size-4" aria-hidden />
            Vence dia 5 · próxima fatura R$ 1.146,20
          </p>
        </div>
        <div>
          <p className="text-ink text-sm font-medium">Parcelas em aberto</p>
          <ul className="mt-3 space-y-2">
            {INSTALLMENTS.map((i) => (
              <li key={i.d} className="bg-surface-sunken flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm">
                <span className="text-ink min-w-0 flex-1 truncate">{i.d}</span>
                <span className="text-ink-3 num text-xs">{i.p}</span>
                <span className="num text-ink w-24 text-right">{i.v}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </MockFrame>
  );
}

const GOALS = [
  { name: "Viagem para o Japão", when: "dez/2027", have: 9680, target: 18000, monthly: 640, onTrack: true },
  { name: "Troca do carro", when: "jun/2028", have: 14200, target: 45000, monthly: 1100, onTrack: true },
  { name: "Curso de especialização", when: "mar/2027", have: 2100, target: 8400, monthly: 700, onTrack: false },
];

function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function MetasScene() {
  return (
    <MockFrame
      path="metas"
      label="Demonstração de metas com valores fictícios: valor guardado, prazo e quanto guardar por mês em cada meta"
    >
      <ul className="grid gap-3 lg:grid-cols-3">
        {GOALS.map((g) => {
          const pct = Math.round((g.have / g.target) * 100);
          return (
            <li key={g.name} className="bg-surface-sunken rounded-xl p-4">
              <div className="flex items-start justify-between gap-2 text-xs">
                <span className="text-ink flex items-center gap-1.5 font-medium">
                  <Target className="text-ink-3 size-4 shrink-0" aria-hidden />
                  {g.name}
                </span>
                <span className="text-ink-3 shrink-0">{g.when}</span>
              </div>
              <p className="num text-ink mt-4 text-xl font-semibold">
                {brl(g.monthly)}
                <span className="text-ink-3 text-sm font-normal">/mês</span>
              </p>
              <p className="text-ink-3 text-xs">
                para chegar a <span className="num">{brl(g.target)}</span> no prazo
              </p>
              <div className="bg-canvas mt-4 h-2 overflow-hidden rounded-full">
                <span
                  className={cn("block h-full rounded-full", g.onTrack ? "bg-positive" : "bg-warning")}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className={cn("mt-2 flex items-center gap-1 text-xs", g.onTrack ? "text-positive" : "text-warning")}>
                {g.onTrack && <Check className="size-3.5" aria-hidden />}
                {g.onTrack ? "No ritmo" : "Abaixo do ritmo"} · <span className="num">{pct}%</span>
              </p>
            </li>
          );
        })}
      </ul>
    </MockFrame>
  );
}
