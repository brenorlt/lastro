import { CalendarX, FileUp, Gift, KeyRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Fatos verificáveis do produto (nada de número de usuários enquanto não houver um real). */
export const FACTS: { icon: LucideIcon; text: string }[] = [
  { icon: KeyRound, text: "Nenhuma senha de banco é pedida" },
  { icon: FileUp, text: "Importa OFX e CSV de qualquer banco" },
  { icon: Gift, text: "Plano Grátis para sempre" },
  { icon: CalendarX, text: "Cancele quando quiser" },
];

/**
 * Faixa de fatos com ícone, abaixo do seletor de produto do hero: um "recibo de confiança".
 * 4 colunas no desktop, 2×2 no celular; as divisórias saem do fundo --line aparecendo no gap de 1px.
 */
export function FactsStrip() {
  return (
    <ul
      aria-label="Fatos sobre o Lastro"
      data-facts
      className="bg-line ring-line mx-auto grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl ring-1 lg:grid-cols-4"
    >
      {FACTS.map((f) => (
        <li
          key={f.text}
          className="bg-surface text-ink flex flex-col items-start gap-2 px-4 py-4 text-sm sm:flex-row sm:items-center sm:gap-3 sm:px-5 sm:py-5"
        >
          <f.icon className="text-ink size-5 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{f.text}</span>
        </li>
      ))}
    </ul>
  );
}
