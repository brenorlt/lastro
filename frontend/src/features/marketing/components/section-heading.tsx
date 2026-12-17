import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  /** Sobre o painel inverso (--surface-inverse), com os textos inversos. O latão nunca entra aqui. */
  inverse?: boolean;
  className?: string;
  id?: string;
}

/** Cabeçalho padrão das seções da landing: rótulo, título em serifa e apoio. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  inverse = false,
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div className={cn("reveal max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "text-xs font-medium tracking-[0.16em] uppercase",
          inverse ? "text-ink-2-on-inverse" : "text-ink-3",
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "font-display mt-3 text-3xl leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]",
          inverse ? "text-ink-on-inverse" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 sm:text-lg", inverse ? "text-ink-2-on-inverse" : "text-ink-2")}>{description}</p>
      )}
    </div>
  );
}
