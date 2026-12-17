"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface HeroTab {
  id: string;
  label: string;
  icon: ReactNode;
  /** Frase de apoio: diz o que olhar na cena. */
  caption: string;
  /** Cena renderizada no servidor e passada pronta: a ilha só alterna a visibilidade. */
  panel: ReactNode;
}

/**
 * Seletor de produto do hero: única ilha client nova da landing. Todas as cenas vêm no HTML
 * (renderizadas no servidor) e ficam empilhadas na mesma célula do grid, então a altura não pula
 * ao trocar de aba. Padrão de abas da WAI-ARIA com ativação automática e foco itinerante.
 * Sem rotação automática.
 */
export function HeroProductTabs({ tabs }: { tabs: HeroTab[] }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const tabId = (i: number) => `${base}-tab-${tabs[i]!.id}`;
  const panelId = (i: number) => `${base}-panel-${tabs[i]!.id}`;

  const select = (i: number, focus = false) => {
    setActive(i);
    setTouched(true);
    if (focus) refs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = tabs.length - 1;
    const next: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    select(next[e.key]!, true);
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Conheça o Lastro por dentro"
        className="bg-surface ring-line mx-auto grid w-full max-w-md grid-cols-2 gap-1.5 rounded-2xl p-1.5 shadow-sm ring-1 sm:max-w-none lg:flex lg:w-fit lg:gap-1 lg:rounded-full lg:p-1"
      >
        {tabs.map((t, i) => {
          const selected = i === active;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tabId(i)}
              aria-selected={selected}
              aria-controls={panelId(i)}
              tabIndex={selected ? 0 : -1}
              data-nav={`hero-aba-${t.id}`}
              onClick={() => select(i)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150",
                "[&_svg]:size-4 [&_svg]:shrink-0",
                i === tabs.length - 1 && tabs.length % 2 === 1 && "col-span-2 lg:col-span-1",
                selected ? "bg-ink text-ink-inverse" : "text-ink-2 hover:bg-surface-sunken hover:text-ink",
              )}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid sm:mt-10">
        {tabs.map((t, i) => {
          const selected = i === active;
          return (
            <div
              key={t.id}
              role="tabpanel"
              id={panelId(i)}
              aria-labelledby={tabId(i)}
              data-panel={t.id}
              // Todas na mesma célula: a maior define a altura. As inativas saem da leitura e do foco.
              // opacity-0 além de invisible: o chat animado força visibility: visible nos filhos.
              className={cn(
                "col-start-1 row-start-1 flex flex-col",
                selected ? "visible" : "pointer-events-none invisible opacity-0",
                selected && touched && "animate-tab-in",
              )}
              tabIndex={selected ? 0 : -1}
              aria-hidden={!selected || undefined}
              inert={!selected}
            >
              <p className="text-ink-2 mx-auto max-w-xl text-center text-sm sm:text-base">{t.caption}</p>
              <div className="mt-10 flex-1 sm:mt-12">{t.panel}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
