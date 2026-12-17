import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { DEMO_NET_WORTH } from "../data";
import { SectionHeading } from "./section-heading";

function reais(value: number): string {
  return Math.round(value).toLocaleString("pt-BR");
}

const { assets, liabilities, netWorth } = DEMO_NET_WORTH;
const freeShare = Math.round(((assets - liabilities) / assets) * 100);

const TERMS = [
  {
    key: "ativos",
    label: "Ativos",
    value: assets,
    text: "Tudo o que você tem: contas, investimentos, imóveis e veículos.",
    operator: { symbol: "−", spoken: "menos" },
  },
  {
    key: "passivos",
    label: "Passivos",
    value: liabilities,
    text: "Tudo o que você deve: fatura, parcelas, empréstimos e financiamentos.",
    operator: { symbol: "=", spoken: "é igual a" },
  },
  {
    key: "patrimonio",
    label: "Patrimônio líquido",
    value: netWorth,
    text: "O que é seu de verdade. É este número que o Lastro acompanha mês a mês.",
    operator: null,
  },
] as const;

/**
 * A tese do app numa conta só: ativos − passivos = patrimônio líquido. O card do resultado é o
 * único lugar novo da landing com latão (--brass-on-inverse sobre --surface-inverse, 7,0:1).
 * Server Component, sem JS. Âncora #patrimonio-liquido para quem busca como calcular.
 */
export function NetWorthEquationSection() {
  return (
    <section
      id="patrimonio-liquido"
      data-section="patrimonio-liquido"
      aria-labelledby="patrimonio-liquido-titulo"
      className="defer-render border-line bg-surface-sunken scroll-mt-20 border-y py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="patrimonio-liquido-titulo"
          eyebrow="Como calcular o patrimônio líquido"
          title={
            <>
              Uma conta simples. <span className="text-ink-2 italic">Que quase ninguém faz.</span>
            </>
          }
          description="Some o que você tem, desconte o que você deve. O Lastro faz essa conta sozinho, com os números que você cadastra."
        />

        <ol className="reveal mx-auto mt-14 grid max-w-5xl items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:gap-4">
          {TERMS.map((t) => {
            const result = t.key === "patrimonio";
            return (
              <Fragment key={t.key}>
                <li
                  data-term={t.key}
                  className={cn(
                    "flex flex-col rounded-2xl p-6 sm:p-7",
                    result ? "bg-surface-inverse on-inverse shadow-lg" : "bg-surface ring-line ring-1",
                  )}
                >
                  <p
                    className={cn(
                      "text-2xs font-medium tracking-[0.14em] uppercase",
                      result ? "text-ink-2-on-inverse" : "text-ink-3",
                    )}
                  >
                    {t.label}
                  </p>
                  <p
                    className={cn(
                      "font-display num mt-3 text-4xl leading-none tracking-tight sm:text-5xl",
                      result ? "text-brass-on-inverse" : "text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "mr-1 align-[0.45em] font-sans text-base",
                        result ? "text-ink-2-on-inverse" : "text-ink-3",
                      )}
                    >
                      R$
                    </span>
                    {reais(t.value)}
                  </p>
                  {result && (
                    // A linha de lastro: quanto dos ativos está livre de dívidas.
                    <div className="mt-5" aria-hidden>
                      <div className="bg-line-on-inverse relative h-px">
                        <span
                          className="bg-brass-on-inverse absolute -top-px left-0 h-0.5"
                          style={{ width: `${freeShare}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <p className={cn("mt-4 text-sm", result ? "text-ink-2-on-inverse" : "text-ink-2")}>
                    {t.text}
                    {result && <> {freeShare}% dos ativos livres de dívidas.</>}
                  </p>
                </li>
                {t.operator && (
                  <li
                    role="presentation"
                    className="font-display text-ink-3 flex items-center justify-center text-4xl leading-none"
                  >
                    <span aria-hidden>{t.operator.symbol}</span>
                    <span className="sr-only">{t.operator.spoken}</span>
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>

        <p className="text-ink-3 mt-6 text-center text-xs" data-demo-note>
          Valores fictícios do painel de demonstração. No seu, a conta usa as contas, dívidas e bens que você cadastra.
        </p>
      </div>
    </section>
  );
}
