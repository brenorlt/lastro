import {
  ArrowRight,
  ChartLine,
  CreditCard,
  FileUp,
  MessagesSquare,
  PieChart,
  Shield,
  Target,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface FeatureLink {
  icon: LucideIcon;
  title: string;
  text: string;
  /** Âncora da landing que mostra o recurso. Sem âncora, o card não é link (nem parece um). */
  href?: string;
}

/**
 * Índice dos recursos reais. As páginas de recurso ainda não existem: cada card aponta para o
 * bloco da landing que mostra aquele recurso.
 */
export const FEATURE_LINKS: FeatureLink[] = [
  {
    icon: PieChart,
    title: "Orçamento",
    text: "Limite por categoria, com alertas em 50%, 80% e 100%.",
    href: "#recurso-orcamento",
  },
  {
    icon: Target,
    title: "Metas",
    text: "Valor, prazo e quanto guardar por mês para chegar lá.",
    href: "#recurso-metas",
  },
  {
    icon: CreditCard,
    title: "Cartões",
    text: "Fatura, fechamento, vencimento e parcelas no lugar certo.",
    href: "#recurso-cartoes",
  },
  {
    icon: Shield,
    title: "Reserva",
    text: "O valor ideal pelo seu custo de vida e os meses já cobertos.",
    href: "#recurso-reserva",
  },
  {
    icon: TrendingUp,
    title: "Investimentos",
    text: "Aplicações por classe, com a rentabilidade que você informa.",
  },
  {
    icon: ChartLine,
    title: "Projeções",
    text: "Seu patrimônio em 10 anos, em três cenários sinalizados.",
    href: "#recurso-projecoes",
  },
  {
    icon: FileUp,
    title: "Importação de extrato",
    text: "OFX ou CSV de qualquer banco, com categoria sugerida.",
    href: "#recurso-importacao",
  },
  {
    icon: MessagesSquare,
    title: "Conector de IA",
    text: "Use o Lastro pelo Claude ou pelo Codex, com o protocolo MCP.",
    href: "#ia",
  },
];

function CardBody({ f, linked }: { f: FeatureLink; linked: boolean }) {
  return (
    <>
      <span className="bg-accent-soft text-ink flex size-10 shrink-0 items-center justify-center rounded-xl">
        <f.icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="mt-4 flex items-center gap-1.5">
        <span className="text-ink font-semibold">{f.title}</span>
        {linked && <ArrowRight className="mk-arrow text-ink-2 size-4" aria-hidden />}
      </span>
      <span className="text-ink-2 mt-1 block text-sm">{f.text}</span>
    </>
  );
}

/** Grade de recursos com ícone e seta, abaixo do bento: o visitante escaneia tudo em dez segundos. */
export function FeatureIndex() {
  return (
    <div className="mt-16">
      <h3 id="recursos-titulo" className="text-ink-3 text-center text-xs font-medium tracking-[0.16em] uppercase">
        Todos os recursos
      </h3>
      <ul aria-labelledby="recursos-titulo" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURE_LINKS.map((f) => (
          <li key={f.title} data-feature={f.title} className="reveal">
            {f.href ? (
              <a
                href={f.href}
                data-nav="recursos"
                className="mk-lift bg-surface ring-line hover:ring-line-strong flex h-full flex-col rounded-2xl p-5 ring-1 hover:shadow-md"
              >
                <CardBody f={f} linked />
              </a>
            ) : (
              <div className="bg-surface-sunken/60 ring-line flex h-full flex-col rounded-2xl p-5 ring-1">
                <CardBody f={f} linked={false} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
