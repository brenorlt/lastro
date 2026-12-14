import type { ReactNode } from "react";
import { CNPJ } from "@/config/site";

/**
 * Casca das páginas legais: título em serifa, data da versão e corpo com tipografia de leitura.
 * Os estilos dos filhos (h2, h3, listas, links) vêm daqui para o texto ficar só semântico.
 */
export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-ink-3 text-xs font-medium tracking-[0.14em] uppercase">Legal</p>
      <h1 className="font-display text-ink mt-3 text-4xl tracking-[-0.02em]">{title}</h1>
      <p className="text-ink-3 mt-2 text-sm">Última atualização: {updated}</p>
      <p className="text-ink-3 mt-1 text-sm">Lastro, CNPJ {CNPJ}</p>
      {intro && <div className="text-ink-2 mt-8 text-base leading-relaxed">{intro}</div>}
      <div className="text-ink-2 [&_h2]:text-ink [&_h3]:text-ink [&_a]:text-accent [&_strong]:text-ink mt-10 space-y-4 text-sm leading-relaxed [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:!mt-12 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:!mt-6 [&_h3]:font-medium [&_li]:pl-1 [&_strong]:font-medium [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
