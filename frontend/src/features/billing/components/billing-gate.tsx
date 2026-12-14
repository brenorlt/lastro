"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Card, Skeleton } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/states";
import { usePlanGate } from "@/stores/plan-gate-store";
import { useBillingStatus } from "../api";
import { isFreePlan } from "../plan";

const BILLING_PATH = "/assinatura";

/**
 * Telas que só existem nos planos pagos (o backend responde PLAN_REQUIRED nelas). No Grátis,
 * mostram um convite em vez de um erro de carregamento.
 */
const PAID_ROUTES: { prefix: string; name: string }[] = [
  { prefix: "/orcamento", name: "O orçamento por categoria" },
  { prefix: "/reserva", name: "A reserva de emergência" },
  { prefix: "/investimentos", name: "Os investimentos" },
  { prefix: "/relatorios", name: "Os relatórios" },
  { prefix: "/planejamento", name: "As projeções" },
  { prefix: "/conectar-claude", name: "O conector para o Claude" },
  { prefix: "/conectar-codex", name: "O conector para o Codex" },
];

export function paidRouteFor(pathname: string) {
  return PAID_ROUTES.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
}

function daysLeft(iso: string): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));
}

function TrialBanner({ trialEndsAt }: { trialEndsAt: string }) {
  const days = daysLeft(trialEndsAt);
  return (
    <Link
      href={BILLING_PATH}
      className="bg-accent-soft text-accent flex items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium hover:underline"
    >
      Seu teste grátis termina em {days} {days === 1 ? "dia" : "dias"} — depois, a conta segue no plano Grátis. Assinar
      agora
    </Link>
  );
}

function FreeBanner() {
  return (
    <Link
      href={BILLING_PATH}
      data-testid="free-plan-banner"
      className="border-line bg-surface-sunken text-ink-2 hover:text-ink flex items-center justify-center gap-2 border-b px-4 py-2 text-center text-xs"
    >
      Você está no plano Grátis.{" "}
      <span className="text-accent font-medium underline-offset-4 hover:underline">Conheça o Mensal e o Anual</span>
    </Link>
  );
}

function PaidFeatureLock({ name }: { name: string }) {
  return (
    <Card className="mx-auto mt-2 max-w-2xl">
      <EmptyState
        icon={Lock}
        title="Recurso dos planos Mensal e Anual"
        description={`${name} faz parte dos planos pagos. Seus dados continuam guardados e voltam a aparecer aqui quando você assinar.`}
        action={
          <Link href={BILLING_PATH} className={buttonVariants()}>
            Ver planos
          </Link>
        }
      />
    </Card>
  );
}

const LIMIT_LABEL: Record<string, string> = {
  accounts: "contas",
  cards: "cartões",
  goals: "metas",
  imports: "importações deste mês",
};

/** Convite para assinar quando a API recusa algo pelo plano (PLAN_REQUIRED ou PLAN_LIMIT). */
export function PlanUpgradeDialog() {
  const error = usePlanGate((s) => s.error);
  const dismiss = usePlanGate((s) => s.dismiss);
  const router = useRouter();
  const limit = error?.code === "PLAN_LIMIT" && error.field ? LIMIT_LABEL[error.field] : undefined;

  return (
    <Dialog open={error !== null} onOpenChange={(open) => !open && dismiss()}>
      {error && (
        <DialogContent
          title={error.code === "PLAN_LIMIT" ? "Você chegou ao limite do plano Grátis" : "Recurso dos planos pagos"}
          description={error.message}
          footer={
            <>
              <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={dismiss}>
                Agora não
              </button>
              <button
                type="button"
                className={buttonVariants()}
                onClick={() => {
                  dismiss();
                  router.push(BILLING_PATH);
                }}
              >
                Ver planos
              </button>
            </>
          }
        >
          <p className="text-ink-2 text-sm">
            {limit
              ? `No Mensal e no Anual, ${limit} não têm limite, e você ainda libera orçamento, investimentos, relatórios e projeções.`
              : "O Mensal e o Anual liberam todos os recursos. O Anual sai pelo menor preço por mês."}
          </p>
        </DialogContent>
      )}
    </Dialog>
  );
}

/**
 * Barreira de UX: redireciona para /assinatura quando a assinatura está bloqueada (fraude ou
 * estorno). No plano Grátis não redireciona: mostra um aviso discreto, troca as telas pagas por
 * um convite e abre o modal de upgrade quando a API recusa algo pelo plano. Só conveniência — a
 * barreira real é o SubscriptionGuard da API.
 */
export function BillingGate({ children }: { children: ReactNode }) {
  const status = useBillingStatus();
  const router = useRouter();
  const pathname = usePathname();
  const isBillingPage = pathname === BILLING_PATH;

  useEffect(() => {
    if (status.data?.status === "BLOCKED" && !isBillingPage) {
      router.replace(BILLING_PATH);
    }
  }, [status.data?.status, isBillingPage, router]);

  if (status.isPending) {
    return (
      <div className="space-y-3 p-6" aria-busy="true">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (status.data?.status === "BLOCKED" && !isBillingPage) return null;

  return (
    <>
      {status.data?.status === "TRIALING" && status.data.trialEndsAt && (
        <TrialBanner trialEndsAt={status.data.trialEndsAt} />
      )}
      {isFreePlan(status.data?.status) && !isBillingPage && <FreeBanner />}
      {children}
      <PlanUpgradeDialog />
    </>
  );
}

/**
 * Fica dentro do AppShell (o BillingGate envolve o shell inteiro): no Grátis, troca o conteúdo
 * das telas pagas por um convite, mantendo menu e navegação.
 */
export function PaidRouteGate({ children }: { children: ReactNode }) {
  const status = useBillingStatus();
  const pathname = usePathname();
  const paidRoute = isFreePlan(status.data?.status) ? paidRouteFor(pathname) : undefined;
  return paidRoute ? <PaidFeatureLock name={paidRoute.name} /> : <>{children}</>;
}
