import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { type Plan, PLANS, SIGNUP_CTA, TRIAL_DAYS } from "../data";
import { SectionHeading } from "./section-heading";

function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function PlanCard({ plan }: { plan: Plan }) {
  const isFree = plan.price === 0;
  return (
    <li
      data-plan={plan.key}
      data-featured={plan.featured ? "true" : undefined}
      className={cn(
        "bg-surface relative flex flex-col rounded-3xl p-7 sm:p-8",
        plan.featured
          ? "ring-accent order-first shadow-lg ring-2 md:order-none md:-my-3 md:py-10"
          : "ring-line shadow-xs ring-1",
      )}
    >
      {plan.badge && (
        <span className="bg-action text-action-ink absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-medium shadow-xs">
          {plan.badge}
        </span>
      )}
      <h3 className="text-ink text-xl font-semibold">{plan.name}</h3>
      <p className="text-ink-2 mt-1 text-sm">{plan.tagline}</p>

      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-ink-3 text-lg">R$</span>
        <span className="font-display num text-ink text-6xl leading-none tracking-tight">
          {formatPrice(plan.price)}
        </span>
        {plan.period && <span className="text-ink-3">/{plan.period}</span>}
      </p>
      <p className={cn("mt-2 text-sm", plan.featured ? "text-accent font-medium" : "text-ink-2")}>{plan.priceNote}</p>

      <ul className="mt-7 grid gap-3">
        {!isFree && (
          <li className="text-ink flex items-start gap-2.5 text-sm font-medium">
            <Check className="text-accent mt-0.5 size-4 shrink-0" aria-hidden />
            Tudo do Grátis, e mais:
          </li>
        )}
        {plan.features.map((f) => (
          <li key={f} className="text-ink-2 flex items-start gap-2.5 text-sm">
            <Check className="text-accent mt-0.5 size-4 shrink-0" aria-hidden />
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-8">
        <Link
          href="/cadastro"
          data-cta={`planos-${plan.key}`}
          className={cn(
            buttonVariants({ size: "lg", variant: plan.featured ? "primary" : "secondary" }),
            "w-full",
            plan.featured && "cta-sheen h-14 text-base",
          )}
        >
          {isFree ? "Criar conta grátis" : SIGNUP_CTA} <ArrowRight aria-hidden />
        </Link>
      </div>
    </li>
  );
}

export function PricingSection() {
  return (
    <section
      id="planos"
      data-section="planos"
      className="defer-render relative scroll-mt-20 overflow-hidden py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="bg-accent/10 pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Preço"
          title={
            <>
              Comece grátis. <span className="text-ink-2 italic">Assine quando quiser tudo.</span>
            </>
          }
          description={`Todo cadastro começa com ${TRIAL_DAYS} dias de tudo liberado, sem cartão. Se você não assinar, a conta continua no Grátis, com seus dados guardados. Sem fidelidade.`}
        />

        <ul className="reveal mx-auto mt-14 grid max-w-5xl items-stretch gap-6 md:grid-cols-3 md:gap-5">
          {PLANS.map((plan) => (
            <PlanCard key={plan.key} plan={plan} />
          ))}
        </ul>

        <p className="text-ink-3 mt-8 text-center text-xs">
          Preços em reais. Pague por Pix, boleto ou cartão, à vista ou com renovação automática no cartão. Impostos
          podem ser aplicados conforme a legislação vigente.
        </p>
      </div>
    </section>
  );
}
