import { ArrowRight, Check, CreditCard, FileUp, LayoutDashboard, MessagesSquare, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { SIGNUP_CTA } from "../data";
import { ChatPreview } from "./ai-connector-section";
import { FactsStrip } from "./facts-strip";
import { type HeroTab, HeroProductTabs } from "./hero-product-tabs";
import { CartoesScene, ExtratoScene, MetasScene } from "./hero-scenes";
import { ProductMockup } from "./product-mockup";

/** Respostas às objeções mais comuns, coladas no botão. */
const REASSURANCES = ["Sem cartão de crédito", "Sem conectar seu banco", "Cancele quando quiser"];

/**
 * Abas do seletor de produto: o H1 promete, as abas provam. Cenas remontadas das prévias que a
 * página já tinha (mockup, bento e seção de IA), todas renderizadas aqui no servidor.
 */
const HERO_TABS: HeroTab[] = [
  {
    id: "painel",
    label: "Painel",
    icon: <LayoutDashboard aria-hidden />,
    caption: "Olhe o número grande: é tudo o que você tem, já descontadas as dívidas.",
    panel: <ProductMockup />,
  },
  {
    id: "extrato",
    label: "Extrato",
    icon: <FileUp aria-hidden />,
    caption: "Solte o OFX ou CSV do banco. Cada linha chega com uma categoria sugerida para você revisar.",
    panel: <ExtratoScene />,
  },
  {
    id: "cartoes",
    label: "Cartões",
    icon: <CreditCard aria-hidden />,
    caption: "A fatura do mês, o limite livre e cada parcela no lugar certo, antes do vencimento.",
    panel: <CartoesScene />,
  },
  {
    id: "metas",
    label: "Metas",
    icon: <Target aria-hidden />,
    caption: "Diga quanto e até quando. O Lastro mostra quanto guardar por mês e se você está no ritmo.",
    panel: <MetasScene />,
  },
  {
    id: "ia",
    label: "Conversa com IA",
    icon: <MessagesSquare aria-hidden />,
    caption: "Pergunte pelo Claude ou pelo Codex. A resposta vem dos seus números, não de palpites.",
    panel: (
      <div className="mx-auto w-full max-w-2xl">
        <ChatPreview />
        <p className="text-ink-3 mt-4 text-center text-xs">Conversa de demonstração com valores fictícios.</p>
      </div>
    ),
  },
];

export function HeroSection() {
  return (
    <section data-section="hero" className="relative isolate overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Grade sutil + brilho: textura de "extrato" atrás do título, só CSS. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_30%,transparent_75%)] [background-size:56px_56px] opacity-[0.35]"
      />
      <div
        aria-hidden
        className="from-accent-soft/70 pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-linear-to-b to-transparent"
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-5xl text-center">
          {/* Aponta sempre para o lançamento mais recente. */}
          <a
            href="#ia"
            data-nav="hero-pill"
            className="animate-rise border-line bg-surface/60 text-ink-2 hover:text-ink hover:border-line-strong inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-xs backdrop-blur transition-colors"
          >
            <span className="bg-accent-soft text-accent inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium">
              <Sparkles className="size-3" aria-hidden />
              Novo
            </span>
            <span className="sm:hidden">Agora no Claude e no Codex</span>
            <span className="hidden sm:inline">Use o Lastro pelo Claude e pelo Codex</span>
            <ArrowRight className="size-3.5" aria-hidden />
          </a>

          {/* Uma promessa só: o patrimônio líquido. Ênfase em itálico na tinta secundária: o latão fica só no número do patrimônio. */}
          <h1 className="font-display text-ink mt-6 text-[2.6rem] leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[4.25rem]">
            Seu patrimônio líquido
            <span className="text-ink-2 block italic">de verdade, numa tela só.</span>
          </h1>

          <p className="text-ink-2 mx-auto mt-6 max-w-2xl text-base sm:text-xl sm:leading-8">
            O Lastro junta contas, cartões, gastos e investimentos e desconta as dívidas para mostrar quanto você
            realmente tem. Importe o extrato do seu banco e veja tudo em minutos,{" "}
            <span className="text-ink">sem planilha e sem entregar a senha do banco</span>.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <div className="relative isolate w-full sm:w-auto">
              <div aria-hidden className="bg-accent/40 absolute inset-0 -z-10 rounded-full blur-2xl" />
              <Link
                href="/cadastro"
                data-cta="hero"
                className={cn(buttonVariants({ size: "lg" }), "cta-sheen h-14 w-full px-8 text-base sm:w-auto")}
              >
                {SIGNUP_CTA} <ArrowRight aria-hidden />
              </Link>
            </div>
            <a
              href="#produto"
              data-nav="hero"
              className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "h-14 px-6")}
            >
              Ver o painel por dentro
            </a>
          </div>

          <ul className="text-ink-2 mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
            {REASSURANCES.map((r) => (
              <li key={r} className="flex items-center gap-1.5">
                <Check className="text-positive size-4" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative isolate mx-auto mt-14 max-w-5xl px-5 sm:mt-16 sm:px-8">
        {/* Sol nascendo: leque de luz lima (a cor de ação da marca) ancorado na borda da prévia. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-full left-1/2 -z-10 h-[240px] w-screen -translate-x-1/2 sm:h-[380px]"
          style={{
            background:
              "radial-gradient(ellipse 55% 100% at 50% 100%, color-mix(in oklab, var(--action), transparent 35%) 0%, color-mix(in oklab, var(--action), transparent 80%) 42%, transparent 78%)",
            filter: "blur(36px)",
          }}
        />
        <HeroProductTabs tabs={HERO_TABS} />
      </div>

      <div className="mt-14 px-5 sm:mt-16 sm:px-8">
        <FactsStrip />
      </div>
    </section>
  );
}
