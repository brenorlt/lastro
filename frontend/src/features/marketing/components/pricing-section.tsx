import { Archive, ArrowRight, Check, CreditCard, LockOpen } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { type Plan, PLANS, PRICING_GUARANTEES, SIGNUP_CTA, TRIAL_DAYS } from "../data";
import { SectionHeading } from "./section-heading";

function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

const GUARANTEE_ICONS: LucideIcon[] = [CreditCard, LockOpen, Archive];

/**
 * O plano em destaque (Anual) é o único card inverso e o mais alto no desktop: o olho vai direto
 * para ele. Sem latão (preço não é patrimônio) e sem lima fora do CTA.
 */
function PlanCard({ plan }: { plan: Plan }) {
  const isFree = plan.price === 0;
  const inv = !!plan.featured;
  return (
    <li
      data-plan={plan.key}
      data-featured={plan.featured ? "true" : undefined}
      className={cn(
        "relative flex flex-col rounded-2xl p-7 sm:p-8",
        inv
          ? "bg-surface-inverse on-inverse order-first shadow-lg md:order-none md:-my-4 md:py-11"
          : "bg-surface ring-line shadow-xs ring-1",
      )}
    >
      {plan.badge && (
        <span className="bg-surface text-ink ring-line absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-medium shadow-xs ring-1">
          {plan.badge}
        </span>
      )}
      <h3 className={cn("text-xl font-semibold", inv ? "text-ink-on-inverse" : "text-ink")}>{plan.name}</h3>
      <p className={cn("mt-1 text-sm", inv ? "text-ink-2-on-inverse" : "text-ink-2")}>{plan.tagline}</p>

      {plan.savingsNote && (
        <p className="text-ink-on-inverse mt-6 text-sm font-medium" data-savings>
          {plan.savingsNote}
        </p>
      )}
      <p className={cn("flex items-baseline gap-1.5", plan.savingsNote ? "mt-2" : "mt-6")}>
        <span className={cn("text-lg", inv ? "text-ink-2-on-inverse" : "text-ink-3")}>R$</span>
        <span
          className={cn(
            "font-display num text-6xl leading-none tracking-tight",
            inv ? "text-ink-on-inverse" : "text-ink",
          )}
        >
          {formatPrice(plan.price)}
        </span>
        {plan.period && <span className={inv ? "text-ink-2-on-inverse" : "text-ink-3"}>/{plan.period}</span>}
      </p>
      <p className={cn("mt-2 text-sm", inv ? "text-ink-2-on-inverse" : "text-ink-2")}>{plan.priceNote}</p>

      <ul className="mt-7 grid gap-3">
        {!isFree && (
          <li className={cn("flex items-start gap-2.5 text-sm font-medium", inv ? "text-ink-on-inverse" : "text-ink")}>
            <Check className={cn("mt-0.5 size-4 shrink-0", inv ? "text-ink-on-inverse" : "text-accent")} aria-hidden />
            Tudo do Grátis, e mais:
          </li>
        )}
        {plan.features.map((f) => (
          <li key={f} className={cn("flex items-start gap-2.5 text-sm", inv ? "text-ink-2-on-inverse" : "text-ink-2")}>
            <Check className={cn("mt-0.5 size-4 shrink-0", inv ? "text-ink-on-inverse" : "text-accent")} aria-hidden />
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-8">
        <Link
          href="/cadastro"
          data-cta={`planos-${plan.key}`}
          className={cn(
            buttonVariants({ size: "lg", variant: inv ? "primary" : "secondary" }),
            "w-full",
            inv && "cta-sheen h-14 text-base",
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

        <ul className="reveal mx-auto mt-16 grid max-w-5xl items-stretch gap-6 md:grid-cols-3 md:gap-5">
          {PLANS.map((plan) => (
            <PlanCard key={plan.key} plan={plan} />
          ))}
        </ul>

        {/* Faixa de garantias: responde às últimas dúvidas logo abaixo dos preços. */}
        <ul
          aria-label="Garantias"
          data-guarantees
          className="bg-surface ring-line reveal mx-auto mt-12 grid max-w-5xl overflow-hidden rounded-2xl ring-1 sm:grid-cols-3"
        >
          {PRICING_GUARANTEES.map((g, i) => {
            const Icon = GUARANTEE_ICONS[i] ?? Check;
            return (
              <li
                key={g}
                className="border-line text-ink flex items-center gap-3 px-5 py-4 text-sm not-first:border-t sm:not-first:border-t-0 sm:not-first:border-l"
              >
                <Icon className="text-ink-2 size-5 shrink-0" strokeWidth={1.75} aria-hidden />
                {g}
              </li>
            );
          })}
        </ul>

        <p className="text-ink-3 mt-6 text-center text-xs">
          Preços em reais. À vista ou com renovação automática no cartão. Impostos podem ser aplicados conforme a
          legislação vigente.
        </p>
      </div>
    </section>
  );
}
