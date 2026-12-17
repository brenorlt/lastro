import { ArrowRight, Landmark, ReceiptText, Scale, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { CNPJ, CONTACT_EMAIL, FOUNDER_NAME } from "@/config/site";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/features/marketing/page-metadata";
import { ANNUAL_PRICE, MONTHLY_PRICE, SIGNUP_CTA } from "@/features/marketing/data";

const TITLE = "Sobre o Lastro — quem faz e por quê";
const DESCRIPTION = `Quem faz o Lastro, por que ele existe e o que guia o produto. Fundado por ${FOUNDER_NAME}.`;

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/sobre",
  absoluteTitle: true,
});

/**
 * TODO(Breno): completar antes de publicar.
 * - photo: salve a foto em frontend/public/sobre/ (ex.: breno.jpg, quadrada, ≥ 480px) e aponte aqui.
 * - bio: 2 ou 3 frases suas, em primeira ou terceira pessoa: quem você é e por que criou o Lastro.
 * Enquanto photo for null, aparece o monograma; a nota de pendência só aparece fora de produção.
 */
const FOUNDER = {
  name: FOUNDER_NAME,
  role: "Fundador",
  photo: null as string | null,
  bio: [`${FOUNDER_NAME} é o fundador do Lastro.`],
  bioPending: true,
};

/** O que guia o produto. Cada item é verificável no próprio Lastro (ver data.ts e as páginas legais). */
const PRINCIPLES = [
  {
    icon: Scale,
    title: "Patrimônio líquido, não só gastos",
    description:
      "Contas, cartões, investimentos, bens e dívidas na mesma conta. O número que importa é o que sobra quando tudo é somado e as dívidas são descontadas.",
  },
  {
    icon: Landmark,
    title: "Sem senha do banco",
    description:
      "O Lastro não se conecta ao seu banco. Você importa o extrato que já baixa no app dele e decide o que entra.",
  },
  {
    icon: ReceiptText,
    title: "Preço às claras",
    description: `Um plano Grátis para sempre e o completo por R$ ${MONTHLY_PRICE} por mês ou R$ ${ANNUAL_PRICE} por ano, com os limites escritos na página de preço. E nenhuma promessa de rendimento: o Lastro organiza, não vende investimento.`,
  },
  {
    icon: Trash2,
    title: "Seus dados, sua decisão",
    description: "Não vendemos dados. Se quiser sair, a exclusão da conta apaga tudo na hora, sem precisar pedir.",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-5 pt-16 pb-12 sm:px-8 sm:pt-24">
        <div className="max-w-3xl">
          <p className="text-ink-3 text-xs font-medium tracking-[0.16em] uppercase">Sobre</p>
          <h1 className="font-display text-ink mt-3 text-4xl leading-[1.05] tracking-[-0.02em] sm:text-6xl">
            Feito para quem quer saber quanto <span className="text-ink-2 italic">realmente tem</span>.
          </h1>
          <div className="text-ink-2 mt-6 space-y-4 text-base leading-relaxed sm:text-lg">
            <p>
              Lastro é o que dá valor a uma moeda: aquilo que existe por trás dela. A ideia do produto é a mesma para o
              seu dinheiro. Em vez de olhar só a fatura do mês ou o saldo de um banco, você vê contas, gastos e
              investimentos juntos, com as dívidas descontadas, e sabe qual é o seu patrimônio líquido de verdade.
            </p>
            <p>
              O Lastro é um produto brasileiro para organização financeira pessoal. Não é banco, corretora nem
              consultoria.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="fundador" className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <div className="bg-surface ring-line flex max-w-3xl flex-col gap-6 rounded-xl p-6 ring-1 sm:flex-row sm:items-start sm:p-8">
          {FOUNDER.photo ? (
            <Image
              src={FOUNDER.photo}
              alt={`Foto de ${FOUNDER.name}`}
              width={112}
              height={112}
              className="size-28 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="bg-surface-sunken text-ink-2 border-line-strong flex size-28 shrink-0 items-center justify-center rounded-2xl border border-dashed text-2xl font-semibold"
            >
              {initials(FOUNDER.name)}
            </div>
          )}
          <div className="min-w-0">
            <h2 id="fundador" className="text-ink text-xl font-semibold">
              {FOUNDER.name}
            </h2>
            <p className="text-ink-3 text-sm">{FOUNDER.role}</p>
            <div className="text-ink-2 mt-4 space-y-3 text-sm leading-relaxed sm:text-base">
              {FOUNDER.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {FOUNDER.bioPending && process.env.NODE_ENV !== "production" && (
              <p role="note" className="bg-warning-soft text-ink mt-4 rounded-lg px-3 py-2 text-xs">
                TODO (só aparece em desenvolvimento): adicionar foto e bio do fundador em
                app/(marketing)/sobre/page.tsx.
              </p>
            )}
            <p className="text-ink-2 mt-4 text-sm">
              Fale direto com a gente:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline-offset-4 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principios" className="border-line border-t py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="text-ink-3 text-xs font-medium tracking-[0.16em] uppercase">O que guia o produto</p>
          <h2
            id="principios"
            className="font-display text-ink mt-3 text-3xl leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]"
          >
            Quatro decisões que não mudam.
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="bg-surface ring-line flex gap-3.5 rounded-2xl p-5 ring-1">
                <span className="bg-positive-soft text-positive flex size-9 shrink-0 items-center justify-center rounded-md">
                  <p.icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="text-ink text-sm font-medium">{p.title}</h3>
                  <p className="text-ink-2 mt-1 text-sm">{p.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-line border-t py-16 sm:py-20">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <dl className="text-ink-2 grid gap-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-ink-3">CNPJ</dt>
              <dd className="num">{CNPJ}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-ink-3">Contato</dt>
              <dd>
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline-offset-4 hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-ink-3">Documentos</dt>
              <dd>
                <Link href="/termos" className="text-accent underline-offset-4 hover:underline">
                  Termos de uso
                </Link>{" "}
                ·{" "}
                <Link href="/privacidade" className="text-accent underline-offset-4 hover:underline">
                  Privacidade
                </Link>
              </dd>
            </div>
          </dl>
          <Link
            href="/cadastro"
            data-cta="sobre"
            className={cn(buttonVariants({ size: "lg" }), "cta-sheen h-14 w-full px-8 text-base md:w-auto")}
          >
            {SIGNUP_CTA} <ArrowRight aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
