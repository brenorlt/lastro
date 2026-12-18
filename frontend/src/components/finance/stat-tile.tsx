"use client";

import { ArrowDown, ArrowUp, Info, Minus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, Skeleton } from "@/components/ui/primitives";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";
import { formatPercent, type MoneyInput } from "@/lib/format";
import { useUiStore } from "@/stores/ui-store";
import { Amount } from "./amount";

export interface StatDelta {
  /** Variação em pontos percentuais, ex.: -12 para “12% menos”. */
  value: number;
  /** Complemento da frase. Padrão: “que o mês anterior”. */
  label?: string;
  /** Qual direção é boa notícia. Despesa caindo é bom: use "down". Padrão: "up". */
  goodWhen?: "up" | "down";
}

type StatTileSize = "sm" | "md";

interface StatTileBase {
  label: string;
  icon?: LucideIcon;
  /** Explicação curta do que o número significa, em linguagem simples. */
  explainer?: string;
  /** Variação contra um período anterior, com seta e cor. */
  delta?: StatDelta;
  footer?: ReactNode;
  flow?: "income" | "expense" | "neutral";
  /** md: painel (padrão). sm: listas densas, como relatórios. */
  size?: StatTileSize;
  /** Cor do número: positive (ganho) ou negative (perda). Padrão: tinta normal. */
  tone?: "positive" | "negative";
  className?: string;
}

/** Dinheiro em `value` (respeita o modo privacidade) ou outro número já formatado em `display` (percentual, “—”). */
type StatTileProps = StatTileBase & ({ value: MoneyInput; display?: never } | { display: ReactNode; value?: never });

const TONE = { positive: "text-positive", negative: "text-negative" } as const;

const BOX: Record<StatTileSize, string> = {
  sm: "flex min-w-0 flex-col gap-2 p-4",
  md: "flex min-w-0 flex-col gap-3 p-4 sm:p-5",
};

const VALUE: Record<StatTileSize, string> = {
  sm: "text-lg",
  md: "text-lg sm:text-2xl",
};

function StatTileRoot({ label, value, display, icon: Icon, explainer, delta, footer, flow, size = "md", tone, className }: StatTileProps) {
  const hidden = useUiStore((s) => s.privacyMode);
  return (
    <Card className={cn(BOX[size], className)}>
      <div className="flex items-center gap-2 text-xs text-ink-2">
        {Icon && <Icon className="size-4 text-ink-3" strokeWidth={1.75} aria-hidden />}
        <span>{label}</span>
        {explainer && (
          <Tooltip content={explainer}>
            <button type="button" className="ml-auto rounded-full text-ink-3 hover:text-ink" aria-label={`O que é ${label}?`}>
              <Info className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
        )}
      </div>
      {display !== undefined ? (
        <span className={cn("num whitespace-normal break-words font-semibold tracking-tight text-ink", VALUE[size], tone && TONE[tone])}>{display}</span>
      ) : (
        <Amount
          value={value ?? 0}
          flow={flow}
          hidden={hidden}
          className={cn("whitespace-normal break-words font-semibold tracking-tight text-ink", VALUE[size], tone && TONE[tone])}
        />
      )}
      {(delta || footer) && (
        <div className="mt-auto space-y-1.5">
          {delta && <DeltaLine delta={delta} />}
          {footer}
        </div>
      )}
    </Card>
  );
}

export function DeltaLine({ delta, className }: { delta: StatDelta; className?: string }) {
  const { value, label = "que o mês anterior", goodWhen = "up" } = delta;
  const rounded = Math.round(Math.abs(value));
  if (rounded === 0) {
    return (
      <p className={cn("flex items-center gap-1 text-2xs font-medium text-ink-3", className)}>
        <Minus className="size-3" aria-hidden /> Sem variação
      </p>
    );
  }
  const up = value > 0;
  const good = up === (goodWhen === "up");
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <p className={cn("flex items-start gap-1 text-2xs font-medium", good ? "text-positive" : "text-negative", className)}>
      <Arrow className="mt-0.5 size-3 shrink-0" aria-hidden />
      <span>
        <span className="num">{formatPercent(rounded, { fractionDigits: 0 })}</span> {up ? "mais" : "menos"} {label}
      </span>
    </p>
  );
}

/**
 * Esqueleto com a forma do StatTile. `footer` imita o rodapé real, para a altura não mudar:
 * "link" para um link (24 px), "text" para uma frase curta (16 px),
 * "progress" para barra + frase (28 px), "none" sem rodapé.
 * Em Server Components use o export nomeado `StatTileSkeleton` (não dá para usar `StatTile.Skeleton` lá).
 */
export function StatTileSkeleton({
  size = "md",
  footer = "link",
  className,
}: {
  size?: StatTileSize;
  footer?: "none" | "link" | "text" | "progress";
  className?: string;
}) {
  return (
    <Card className={cn(BOX[size], className)} aria-busy="true" aria-label="Carregando">
      <div className="flex h-[18px] items-center gap-2">
        <Skeleton className="size-4" />
        <Skeleton className="h-3 w-28" />
      </div>
      <div className={cn("flex items-center", size === "md" ? "h-[26px] sm:h-8" : "h-[26px]")}>
        <Skeleton className={size === "md" ? "h-5 w-32 sm:h-7 sm:w-36" : "h-5 w-28"} />
      </div>
      {footer !== "none" && (
        <div className="mt-auto space-y-1.5">
          {footer === "progress" && <Skeleton className="h-1.5 w-full rounded-full" />}
          <div className={cn("flex items-center", footer === "link" ? "h-6" : "h-4")}>
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      )}
    </Card>
  );
}

export const StatTile = Object.assign(StatTileRoot, { Skeleton: StatTileSkeleton });
