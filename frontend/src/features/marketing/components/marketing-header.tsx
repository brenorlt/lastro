"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { SIGNUP_CTA } from "../data";

/** Cinco destinos. Como funciona e Comparativo saíram do menu, mas continuam na página. */
export const HEADER_LINKS = [
  { href: "/#produto", label: "Produto" },
  { href: "/#ia", label: "IA" },
  { href: "/#seguranca", label: "Segurança" },
  { href: "/#planos", label: "Preço" },
  { href: "/#faq", label: "Perguntas" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    // Navbar flutuante em pílula (máx. 1152px), na camada translúcida do DS. bg-surface/90 mantém o
    // texto acima de 4,5:1 sobre qualquer coisa que passe por trás, inclusive o painel inverso.
    <header className="sticky top-0 z-40 px-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] sm:px-5">
      <div className="bg-surface/90 ring-line/80 relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pr-2 pl-5 shadow-sm ring-1 backdrop-blur-xl backdrop-saturate-150 sm:pl-6">
        <Link href="/" aria-label="Lastro — início">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {HEADER_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-nav="header"
              className="text-ink-2 hover:bg-surface-sunken hover:text-ink inline-flex h-10 items-center rounded-full px-3.5 text-sm transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-1 lg:flex">
          <Link href="/entrar" className={cn(buttonVariants({ variant: "ghost" }), "rounded-full")}>
            Entrar
          </Link>
          <Link href="/cadastro" data-cta="header" className={cn(buttonVariants(), "rounded-full")}>
            Testar grátis
          </Link>
        </div>
        {/* O header é sticky: no celular este é o único CTA sempre à vista durante a rolagem. */}
        <div className="flex items-center gap-1 lg:hidden">
          <Link href="/cadastro" data-cta="header-mobile" className={cn(buttonVariants(), "rounded-full")}>
            Testar grátis
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-principal-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="text-ink-2 hover:bg-surface-sunken flex size-10 items-center justify-center rounded-full"
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {/* O menu flutua sobre a página (absolute) em vez de empurrá-la: abrir e fechar não muda o
          layout, então o salto para a âncora do link tocado não é deslocado no meio da rolagem.
          grid-rows 0fr→1fr anima até a altura real do conteúdo, sem limite fixo que corte itens. */}
      <div
        className={cn(
          "bg-surface absolute inset-x-3 top-full mt-2 grid rounded-2xl transition-[grid-template-rows] duration-200 ease-out sm:inset-x-5 lg:hidden",
          open ? "ring-line grid-rows-[1fr] shadow-lg ring-1" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <nav
            id="menu-principal-mobile"
            aria-label="Principal"
            className="flex max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto px-3 py-3"
          >
            {HEADER_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                data-nav="menu-mobile"
                onClick={() => setOpen(false)}
                className="text-ink-2 hover:bg-surface-sunken hover:text-ink flex min-h-11 items-center rounded-lg px-3 text-sm"
              >
                {l.label}
              </a>
            ))}
            <div className="border-line mt-2 flex flex-col gap-2 border-t pt-4">
              <Link href="/cadastro" data-cta="menu-mobile" onClick={() => setOpen(false)} className={buttonVariants()}>
                {SIGNUP_CTA}
              </Link>
              <Link href="/entrar" onClick={() => setOpen(false)} className={buttonVariants({ variant: "secondary" })}>
                Entrar
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
