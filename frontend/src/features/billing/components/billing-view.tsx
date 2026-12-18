"use client";

import { Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardNoticeIcon, Skeleton } from "@/components/ui/primitives";
import { ErrorState } from "@/components/ui/states";
import { toast } from "@/components/ui/toaster";
import { formatDate } from "@/lib/format";
import { userMessage } from "@/services/api-error";
import { useBillingStatus, useExtendTrial } from "../api";
import { CheckoutOptions } from "./checkout-options";
import { PurchaseEvent } from "./purchase-event";
import { freeLimits, isFreePlan, PLAN_NAME } from "../plan";

/** Para quem deixou o teste vencer: libera mais 7 dias, uma vez por conta. */
function TrialExtensionCard() {
  const extend = useExtendTrial();
  const onClick = () =>
    extend.mutate(undefined, {
      onSuccess: () => toast.success("Pronto: você tem mais 7 dias com tudo liberado."),
      onError: (err) => toast.error(userMessage(err)),
    });
  return (
    <Card tone="notice" padding="lg" className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
      <CardNoticeIcon icon={Clock} />
      <div className="min-w-0 flex-1">
        <p className="text-ink text-sm font-medium">Ganhe mais 7 dias grátis</p>
        <p className="text-ink-2 text-sm">
          O teste acabou antes de dar tempo? Libere mais 7 dias com tudo incluído, sem cartão. Vale uma vez por conta.
        </p>
      </div>
      <Button className="shrink-0" onClick={onClick} loading={extend.isPending}>
        Ganhar mais 7 dias
      </Button>
    </Card>
  );
}

function daysLeft(iso: string): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));
}

export function BillingView({ returnedFromCheckout = false }: { returnedFromCheckout?: boolean }) {
  // Na volta do checkout de cartão o webhook costuma chegar em segundos: confere o status
  // com frequência até o acesso liberar.
  const status = useBillingStatus({
    refetchInterval: (query) => (returnedFromCheckout && query.state.data?.status !== "ACTIVE" ? 4000 : false),
  });

  // Fica antes dos retornos antecipados: o evento precisa ver todas as trocas de status.
  const purchaseEvent = <PurchaseEvent status={status.data} returnedFromCheckout={returnedFromCheckout} />;

  if (status.isPending) {
    return (
      <Card padding="lg" className="space-y-4" aria-busy="true">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  }
  if (status.isError || !status.data) {
    return (
      <Card>
        <ErrorState description={userMessage(status.error)} onRetry={() => void status.refetch()} />
      </Card>
    );
  }

  const s = status.data;
  const isTrialing = s.status === "TRIALING";
  const isBlocked = s.status === "BLOCKED";
  const isActive = s.status === "ACTIVE";
  const isFree = isFreePlan(s.status);
  const limits = freeLimits(s);

  return (
    <>
      {purchaseEvent}
      <PageHeader
        title="Plano e cobrança"
        description={
          isTrialing
            ? `Seu teste grátis termina em ${s.trialEndsAt ? daysLeft(s.trialEndsAt) : 0} dias.`
            : isBlocked
              ? "O acesso a esta conta está suspenso. Escolha uma forma de pagamento ou fale com o suporte."
              : isFree
                ? "Você está no plano Grátis. Assine o Mensal ou o Anual para liberar todos os recursos."
                : s.plan
                  ? `Plano ${PLAN_NAME[s.plan]}, com todos os recursos.`
                  : "Todos os recursos liberados."
        }
      />

      {isFree && s.trialExtensionAvailable && <TrialExtensionCard />}

      {isFree && (
        <Card className="mb-6">
          <CardBody>
            <p className="text-ink text-sm font-medium">Plano Grátis</p>
            <p className="text-ink-2 text-sm">
              Até {limits.accounts} contas, {limits.cards} {limits.cards === 1 ? "cartão" : "cartões"},{" "}
              {limits.importsPerMonth} {limits.importsPerMonth === 1 ? "importação" : "importações"} por mês e{" "}
              {limits.goals} {limits.goals === 1 ? "meta" : "metas"}, com lançamentos, painel e patrimônio. Orçamento,
              reserva, investimentos, relatórios, projeções e o conector de IA ficam nos planos pagos. Nada do que você
              já cadastrou foi apagado.
            </p>
          </CardBody>
        </Card>
      )}

      {isActive && (
        <Card className="mb-6">
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-ink text-sm font-medium">
                {s.plan ? `Plano ${PLAN_NAME[s.plan]} · ` : ""}
                {s.hasRecurringSubscription ? "assinatura ativa (renova sozinha)" : "acesso ativo"}
              </p>
              <p className="text-ink-2 text-sm">
                {s.currentPeriodEnd
                  ? `${s.hasRecurringSubscription ? "Próxima cobrança" : "Vence"} em ${formatDate(s.currentPeriodEnd)}`
                  : null}
                {s.cancelAtPeriodEnd && " · recorrência cancelada, acesso mantido até o fim do ciclo"}
              </p>
            </div>
          </CardBody>
        </Card>
      )}

      {!isActive && returnedFromCheckout && (
        <Card className="mb-6">
          <CardBody>
            <p className="text-ink-2 text-sm">
              Recebemos seu retorno do checkout. Assim que o pagamento for confirmado, o acesso libera sozinho aqui.
            </p>
          </CardBody>
        </Card>
      )}

      {!isActive || s.cancelAtPeriodEnd ? <CheckoutOptions /> : null}
    </>
  );
}
