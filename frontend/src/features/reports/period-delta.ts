import type { StatDelta } from "@/components/finance/stat-tile";
import { toNumber } from "@/lib/format";

/** Complemento da frase da variação, conforme o período de comparação. */
export function comparisonLabel(months: number | null): string {
  if (months === 1) return "que o mês anterior";
  if (months && months > 1) return `que os ${months} meses anteriores`;
  return "que o período anterior";
}

/**
 * Variação percentual contra o período anterior. Sem base (anterior zerado ou ausente),
 * não há porcentagem que faça sentido: devolve undefined e o número aparece sem variação.
 */
export function periodDelta(
  current: string,
  previous: string | undefined,
  months: number | null,
  goodWhen: StatDelta["goodWhen"] = "up",
): StatDelta | undefined {
  if (previous === undefined) return undefined;
  const base = toNumber(previous);
  if (base <= 0) return undefined;
  return { value: ((toNumber(current) - base) / base) * 100, label: comparisonLabel(months), goodWhen };
}
