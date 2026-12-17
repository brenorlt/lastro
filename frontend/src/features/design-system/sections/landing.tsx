import { ArrowRight, FileSpreadsheet, LayoutDashboard, Target, Wallet } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { FactsStrip } from "@/features/marketing/components/facts-strip";
import { FeatureIndex } from "@/features/marketing/components/feature-index";
import { HeroProductTabs } from "@/features/marketing/components/hero-product-tabs";
import { DsExample, DsSection } from "../section";

/** Tokens inversos: iguais nos dois temas. Contraste medido sobre --surface-inverse (#17302F). */
const INVERSE = [
  { token: "surface-inverse", value: "#17302F", role: "Painel de IA, card Anual e card do patrimônio", ratio: "base" },
  { token: "ink-on-inverse", value: "#F2F2EF", role: "Texto principal sobre o inverso", ratio: "12,5 : 1" },
  { token: "ink-2-on-inverse", value: "#B9C9C6", role: "Texto secundário sobre o inverso", ratio: "8,2 : 1" },
  { token: "brass-on-inverse", value: "#D6B36E", role: "Somente o número do patrimônio", ratio: "7,0 : 1" },
  { token: "line-on-inverse", value: "#2F4B49", role: "Divisória decorativa, nunca informação", ratio: "1,5 : 1" },
  { token: "action (lima)", value: "#9EEA6C", role: "Fundo do CTA, com texto #244C4E", ratio: "9,6 / 6,5 : 1" },
];

function DemoScene({ label }: { label: string }) {
  return <Card className="text-ink-3 flex h-40 items-center justify-center text-sm">Cena de exemplo: {label}</Card>;
}

export function LandingSection() {
  return (
    <DsSection
      id="landing"
      eyebrow="Landing"
      title="Componentes da landing"
      description="A landing é sempre clara (paleta da marca). Os tokens inversos são iguais nos dois temas e servem para no máximo um painel inverso por tela. O latão continua exclusivo do patrimônio: o número e a linha de lastro."
    >
      <div className="space-y-12">
        <DsExample label="Tokens inversos — contraste sobre #17302F">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INVERSE.map((c) => (
              <Card key={c.token} className="flex items-center gap-4 p-4">
                <span className="ring-line size-10 shrink-0 rounded-md ring-1" style={{ background: c.value }} />
                <div className="min-w-0 text-xs">
                  <p className="text-ink font-mono text-sm">--{c.token}</p>
                  <p className="text-ink-2 truncate">{c.role}</p>
                  <p className="num text-ink-3">{c.ratio}</p>
                </div>
              </Card>
            ))}
          </div>
        </DsExample>

        <div className="grid gap-8 lg:grid-cols-2">
          <DsExample label="Painel inverso (um por tela) — raio 2xl, CTA lima, sem latão">
            <div className="on-inverse bg-surface-inverse rounded-2xl p-6">
              <p className="text-2xs text-ink-2-on-inverse font-medium tracking-[0.14em] uppercase">Novo · Conector</p>
              <p className="font-display text-ink-on-inverse mt-2 text-3xl leading-tight">
                Seu dinheiro, numa conversa. <span className="text-ink-2-on-inverse italic">No Claude.</span>
              </p>
              <p className="text-ink-2-on-inverse mt-3 text-sm">Texto secundário sobre o inverso, 8,2:1.</p>
              <ul className="mt-4 flex gap-2 text-sm">
                <li className="text-ink-on-inverse ring-line-on-inverse rounded-full px-3 py-1.5 ring-1">Claude</li>
                <li className="text-ink-on-inverse ring-line-on-inverse rounded-full px-3 py-1.5 ring-1">Codex</li>
              </ul>
              <Link href="#landing" className={cn(buttonVariants(), "mt-5")}>
                Testar grátis <ArrowRight aria-hidden />
              </Link>
            </div>
          </DsExample>

          <DsExample label="Cartão de contexto do patrimônio — o único latão novo (7,0:1)">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
              <div className="bg-surface ring-line rounded-2xl p-5 ring-1">
                <p className="text-2xs text-ink-3 tracking-[0.14em] uppercase">Passivos</p>
                <p className="num font-display text-ink mt-2 text-4xl">43.150</p>
              </div>
              <span aria-hidden className="font-display text-ink-3 flex items-center justify-center text-3xl">
                =
              </span>
              <div className="on-inverse bg-surface-inverse rounded-2xl p-5">
                <p className="text-2xs text-ink-2-on-inverse tracking-[0.14em] uppercase">Patrimônio líquido</p>
                <p className="num font-display text-brass-on-inverse mt-2 text-4xl">228.750</p>
                <div className="bg-line-on-inverse relative mt-3 h-px" aria-hidden>
                  <span className="bg-brass-on-inverse absolute -top-px left-0 h-0.5 w-[84%]" />
                </div>
              </div>
            </div>
          </DsExample>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <DsExample label="Card de preço inverso (plano em destaque) — selo neutro, nunca âmbar">
            <div className="on-inverse bg-surface-inverse relative max-w-xs rounded-2xl p-6 shadow-lg">
              <span className="bg-surface text-ink ring-line absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-medium ring-1">
                Menor preço por mês
              </span>
              <p className="text-ink-on-inverse text-lg font-semibold">Anual</p>
              <p className="text-ink-on-inverse mt-4 text-sm font-medium">Economize R$ 125 por ano</p>
              <p className="mt-1 flex items-baseline gap-1">
                <span className="text-ink-2-on-inverse">R$</span>
                <span className="num font-display text-ink-on-inverse text-5xl">175</span>
                <span className="text-ink-2-on-inverse">/ano</span>
              </p>
              <p className="text-ink-2-on-inverse mt-1 text-sm">Equivale a R$ 14,58 por mês.</p>
            </div>
          </DsExample>

          <DsExample label="Movimento de marketing — sobe 2px, seta desliza 2px, 200ms ease-out (só na landing)">
            <a
              href="#landing"
              className="mk-lift bg-surface ring-line flex max-w-xs flex-col rounded-2xl p-5 ring-1 hover:shadow-md"
            >
              <span className="bg-accent-soft text-ink flex size-10 items-center justify-center rounded-xl">
                <Wallet className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="text-ink mt-4 flex items-center gap-1.5 font-semibold">
                Passe o mouse <ArrowRight className="mk-arrow text-ink-2 size-4" aria-hidden />
              </span>
              <span className="text-ink-2 mt-1 text-sm">Com movimento reduzido, nada se mexe.</span>
            </a>
          </DsExample>
        </div>

        <DsExample label="Abas do hero (seletor de produto) — pílula, ativa em tinta, troca com fade de 0,6 a 1 em 180ms, setas/Home/End">
          <HeroProductTabs
            tabs={[
              {
                id: "ds-painel",
                label: "Painel",
                icon: <LayoutDashboard aria-hidden />,
                caption: "Frase de apoio: o que olhar.",
                panel: <DemoScene label="Painel" />,
              },
              {
                id: "ds-extrato",
                label: "Extrato",
                icon: <FileSpreadsheet aria-hidden />,
                caption: "Cada aba conta uma história curta.",
                panel: <DemoScene label="Extrato" />,
              },
              {
                id: "ds-metas",
                label: "Metas",
                icon: <Target aria-hidden />,
                caption: "Sem rotação automática.",
                panel: <DemoScene label="Metas" />,
              },
            ]}
          />
        </DsExample>

        <DsExample label="Faixa de fatos — 4 colunas no desktop, 2×2 no celular, ícones em tinta">
          <FactsStrip />
        </DsExample>

        <DsExample label="Cartão por perfil — ícone em accent-soft, texto em tinta">
          <div className="bg-surface ring-line flex max-w-sm gap-4 rounded-2xl p-5 ring-1">
            <span className="bg-accent-soft text-ink flex size-10 shrink-0 items-center justify-center rounded-xl">
              <FileSpreadsheet className="size-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div>
              <p className="text-ink font-semibold">Vim da planilha</p>
              <p className="text-ink-2 mt-1 text-sm">Importe o extrato e deixe as fórmulas com o Lastro.</p>
              <p className="text-ink-3 mt-3 text-xs">Importação de extrato</p>
            </div>
          </div>
        </DsExample>

        <DsExample label="Grade de recursos — link para âncora com seta; sem âncora, card sem cara de link">
          <FeatureIndex />
        </DsExample>

        <DsExample label="Navbar flutuante em pílula — máx. 1152px, blur, cinco links, CTA lima, alvos de 40px">
          <div className="bg-surface/90 ring-line/80 flex h-14 items-center justify-between rounded-full pr-2 pl-5 shadow-sm ring-1 backdrop-blur-xl">
            <span className="font-display text-ink text-lg">Lastro</span>
            <span className="text-ink-2 hidden gap-1 text-sm md:flex">
              {["Produto", "IA", "Segurança", "Preço", "Perguntas"].map((l) => (
                <span key={l} className="inline-flex h-10 items-center rounded-full px-3.5">
                  {l}
                </span>
              ))}
            </span>
            <span className={cn(buttonVariants(), "rounded-full")}>Testar grátis</span>
          </div>
        </DsExample>
      </div>
    </DsSection>
  );
}
