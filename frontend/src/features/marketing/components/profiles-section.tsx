import { FileSpreadsheet, Layers, MessagesSquare, Shield, Target, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

export interface Profile {
  icon: LucideIcon;
  name: string;
  text: string;
  /** O recurso do produto que resolve a dor desse perfil. */
  feature: string;
}

/** Só perfis que o produto atende hoje. Cada um liga a dor ao recurso que resolve. */
export const PROFILES: Profile[] = [
  {
    icon: FileSpreadsheet,
    name: "Vim da planilha",
    text: "Importe o extrato em OFX ou CSV e deixe as fórmulas com o Lastro.",
    feature: "Importação de extrato",
  },
  {
    icon: Layers,
    name: "Invisto em várias corretoras",
    text: "Registre cada aplicação por classe e veja tudo somado num só patrimônio.",
    feature: "Investimentos",
  },
  {
    icon: TrendingDown,
    name: "Quero sair das dívidas",
    text: "Fatura, parcelas e financiamentos à vista, descontados do patrimônio mês a mês.",
    feature: "Cartões e patrimônio",
  },
  {
    icon: Shield,
    name: "Estou montando a reserva",
    text: "O valor ideal pelo seu custo de vida e quantos meses você já tem protegidos.",
    feature: "Reserva de emergência",
  },
  {
    icon: MessagesSquare,
    name: "Uso Claude ou Codex",
    text: "Pergunte, lance gastos e acompanhe metas pela conversa, com os seus números.",
    feature: "Conector de IA",
  },
  {
    icon: Target,
    name: "Quero metas com número",
    text: "Diga quanto e até quando. O Lastro calcula quanto guardar por mês.",
    feature: "Metas",
  },
];

/** Cartões por perfil: complementam o "Soa familiar?" (não o substituem). Sem JS. */
export function ProfilesSection() {
  return (
    <section
      id="para-quem"
      data-section="para-quem"
      aria-labelledby="para-quem-titulo"
      className="defer-render scroll-mt-20 pb-20 sm:pb-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="para-quem-titulo"
          eyebrow="Para quem é"
          title={
            <>
              Seja qual for o seu ponto de partida, <span className="text-ink-2 italic">tem um caminho.</span>
            </>
          }
        />
        <ul className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROFILES.map((p) => (
            <li
              key={p.name}
              data-profile
              className="reveal bg-surface ring-line flex gap-4 rounded-2xl p-5 ring-1 sm:p-6"
            >
              <span className="bg-accent-soft text-ink flex size-10 shrink-0 items-center justify-center rounded-xl">
                <p.icon className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="min-w-0">
                <h3 className="text-ink font-semibold">{p.name}</h3>
                <p className="text-ink-2 mt-1 text-sm">{p.text}</p>
                <p className="text-ink-3 mt-3 text-xs">
                  <span className="sr-only">Recurso: </span>
                  {p.feature}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
