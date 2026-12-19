"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NetWorthHero } from "@/components/finance/net-worth-hero";
import { Field } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { buttonVariants } from "@/components/ui/button-variants";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { CALCULATOR_EXAMPLE, type CalculatorInput, netWorthFrom } from "../net-worth-calculator";

const FIELDS: { key: keyof CalculatorInput; label: string; hint: string }[] = [
  { key: "cash", label: "Em contas", hint: "Corrente, poupança, carteira" },
  { key: "invested", label: "Investido", hint: "Renda fixa, ações, cripto" },
  { key: "debts", label: "Dívidas", hint: "Fatura, parcelas, empréstimos" },
];

/**
 * O hero mostra o produto funcionando: a pessoa digita os números dela e vê o patrimônio
 * líquido se montar na hora, com a mesma régua de lastro do painel. Tudo fica no navegador:
 * o evento de analytics diz só que a calculadora foi usada, nunca os valores.
 */
export function HeroNetWorthCalculator() {
  const [values, setValues] = useState<CalculatorInput>({ ...CALCULATOR_EXAMPLE });
  const [edited, setEdited] = useState(false);
  const tracked = useRef(false);
  const { assets, liabilities, netWorth } = netWorthFrom(values);

  const update = (key: keyof CalculatorInput, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setEdited(true);
    if (!tracked.current) {
      tracked.current = true;
      track("calculator_use", { section: "hero" });
    }
  };

  // #patrimonio-liquido: âncora antiga de quem busca como calcular o patrimônio líquido.
  return (
    <div
      id="patrimonio-liquido"
      className="bg-surface ring-line scroll-mt-24 rounded-2xl p-5 text-left shadow-sm ring-1 sm:p-7"
    >
      <h2 className="text-ink text-base font-medium">Calcule seu patrimônio líquido</h2>
      <p className="text-ink-2 mt-1 text-sm">
        {edited ? "Nada do que você digita sai do seu navegador" : "Valores de exemplo. Troque pelos seus números"}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {FIELDS.map((f) => (
          <Field key={f.key} label={f.label} hint={f.hint}>
            <MoneyInput value={values[f.key]} onChange={(v) => update(f.key, v)} />
          </Field>
        ))}
      </div>

      <div aria-live="polite" className="border-line mt-6 border-t pt-6">
        <NetWorthHero netWorth={netWorth} assets={assets} liabilities={liabilities} />
      </div>

      {/* Depois que a pessoa põe os números dela, o próximo passo natural é acompanhar esse número. */}
      {edited ? (
        <div className="border-line mt-6 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-2 text-sm">
            No Lastro, esse número se refaz a cada lançamento que você registra ou importa
          </p>
          <Link href="/cadastro" data-cta="calculadora" className={cn(buttonVariants(), "shrink-0 rounded-full")}>
            Acompanhar no Lastro <ArrowRight aria-hidden />
          </Link>
        </div>
      ) : (
        <p className="text-ink-3 mt-5 text-xs">
          No Lastro, esse número se refaz a cada lançamento que você registra ou importa.
        </p>
      )}
    </div>
  );
}
