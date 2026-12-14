import { TESTIMONIALS } from "../data";
import { SectionHeading } from "./section-heading";

/**
 * Espaço reservado para depoimentos reais. Com TESTIMONIALS vazio (hoje), não renderiza nada:
 * nem título, nem placeholder. Basta adicionar itens em data.ts para a seção aparecer.
 */
export function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section data-section="depoimentos" className="defer-render py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Quem usa" title="O que dizem as pessoas que usam o Lastro." />
        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <li key={`${t.name}-${t.quote.slice(0, 24)}`} className="reveal">
              <figure className="bg-surface ring-line flex h-full flex-col rounded-2xl p-6 ring-1">
                <blockquote className="text-ink flex-1 text-base leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="text-ink font-medium">{t.name}</span>
                  {t.detail && <span className="text-ink-3 block">{t.detail}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
