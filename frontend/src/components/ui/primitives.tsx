/* Primitivos pequenos e sem estado: Badge, Card (e partes), Skeleton, Kbd, Separator, Avatar. */
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-2xs font-medium [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-surface-sunken text-ink-2",
        accent: "bg-accent-soft text-accent",
        positive: "bg-positive-soft text-positive",
        negative: "bg-negative-soft text-negative",
        warning: "bg-warning-soft text-warning",
        brass: "bg-brass-soft text-brass",
        outline: "text-ink-2 ring-1 ring-line ring-inset",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  tone,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

/*
 * Card com variantes. <Card> sem propriedades continua idêntico ao de sempre.
 * - tone="highlight": uma escolha recomendada entre várias (no máximo um por tela).
 * - tone="notice": pede atenção sem ser erro (convite, teste acabando, pagamento pendente).
 * - tone="sunken": conteúdo secundário dentro de outro card.
 * - interactive: o card inteiro abre ou edita algo; use com <CardAction>.
 */
export const cardVariants = cva("rounded-xl bg-surface shadow-sm ring-1 ring-line", {
  variants: {
    tone: {
      default: "",
      highlight: "relative ring-2 ring-accent",
      notice: "relative overflow-hidden",
      sunken: "bg-surface-sunken shadow-none ring-0",
    },
    padding: {
      none: "",
      sm: "p-4",
      md: "p-5",
      lg: "p-5 sm:p-6",
    },
    interactive: {
      true: "group relative transition-shadow hover:shadow-card-hover",
      false: "",
    },
  },
  defaultVariants: { tone: "default", padding: "none", interactive: false },
});

type CardProps = ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    /** Selo no topo do card, como “Recomendado”. Pensado para tone="highlight". */
    badge?: ReactNode;
  };

function CardRoot({ tone, padding, interactive, badge, className, children, ...props }: CardProps) {
  return (
    <div className={cn(cardVariants({ tone, padding, interactive }), badge && "relative", className)} {...props}>
      {tone === "notice" && <span aria-hidden data-slot="card-stripe" className="absolute inset-y-0 left-0 w-1 bg-brass" />}
      {badge && (
        <Badge tone="accent" className="absolute -top-3 left-5">
          {badge}
        </Badge>
      )}
      {children}
    </div>
  );
}

/** Ícone em destaque dos avisos (tone="notice"): quadrado cor de latão. */
export function CardNoticeIcon({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-md bg-brass-soft text-brass", className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

/**
 * Estica o clique para o card inteiro (o card precisa de `interactive` ou `relative`).
 * Outros botões dentro do card ficam por cima com `relative z-10`.
 */
export function CardAction({ asChild, className, type = "button", ...props }: ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(
        "text-left after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent",
        className,
      )}
      {...props}
    />
  );
}

/** Ações no fim do card. Num card `flex flex-col`, `mt-auto` alinha os rodapés de cards lado a lado. */
export function CardFooter({ bordered, className, ...props }: HTMLAttributes<HTMLDivElement> & { bordered?: boolean }) {
  return (
    <div
      className={cn(
        "mt-auto flex flex-wrap items-center justify-end gap-2 px-5 pb-5 sm:px-6 sm:pb-6",
        bordered ? "border-t border-line pt-4" : "pt-0",
        className,
      )}
      {...props}
    />
  );
}

/** Esqueleto com a forma de CardHeader + CardBody, para a altura não mudar quando os dados chegam. */
export function CardSkeleton({
  rows = 3,
  description = true,
  className,
}: {
  rows?: number;
  description?: boolean;
  className?: string;
}) {
  return (
    <CardRoot className={className} aria-busy="true" aria-label="Carregando">
      <div className="space-y-0.5 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-40" />
        </div>
        {description && (
          <div className="flex h-[18px] items-center">
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
        )}
      </div>
      <div className="space-y-3 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </CardRoot>
  );
}

export const Card = Object.assign(CardRoot, { Skeleton: CardSkeleton });

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6", className)}>
      <div className="min-w-0 space-y-0.5">
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        {description && <p className="text-xs text-ink-3">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 pb-5 pt-4 sm:px-6 sm:pb-6", className)} {...props} />;
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn("skeleton rounded-sm", className)} {...props} />;
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-surface px-1 font-sans text-2xs text-ink-3 ring-1 ring-line ring-inset",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function Separator({ className, vertical }: { className?: string; vertical?: boolean }) {
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={cn("shrink-0 bg-line", vertical ? "w-px self-stretch" : "h-px w-full", className)}
    />
  );
}

export function Avatar({ name, src, size = 32 }: { name: string; src?: string | null; size?: number }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brass-soft font-medium text-brass"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar vem de URL do usuário
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials}</span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  );
}
