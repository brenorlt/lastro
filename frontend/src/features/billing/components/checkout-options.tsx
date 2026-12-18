"use client";

import { Barcode, Check, Copy, CreditCard, ExternalLink, QrCode, Repeat } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { BillingPlan } from "@/types/billing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, Card, CardBody, CardFooter, CardHeader } from "@/components/ui/primitives";
import { toast } from "@/components/ui/toaster";
import { userMessage } from "@/services/api-error";
import { useBillingStatus, useCheckoutBoleto, useCheckoutCard, useCheckoutPix, useCheckoutSubscription } from "../api";
import { formatBRL, planPrices } from "../plan";

function formatTaxId(digits: string): string {
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digits
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

function isValidTaxId(digits: string): boolean {
  return digits.length === 11 || digits.length === 14;
}

function PixPanel({ plan, planPrice }: { plan: BillingPlan; planPrice: string }) {
  const checkout = useCheckoutPix();
  // Enquanto aguarda o pagamento, confere o status a cada 4s — o webhook da AbacatePay
  // confirma o Pix em segundos e libera o acesso automaticamente.
  useBillingStatus({ refetchInterval: checkout.data ? 4000 : false });

  if (!checkout.data) {
    return (
      <Button
        className="w-full"
        loading={checkout.isPending}
        onClick={() => checkout.mutate(plan, { onError: (err) => toast.error(userMessage(err)) })}
      >
        Gerar Pix de {planPrice}
      </Button>
    );
  }

  const copy = async () => {
    await navigator.clipboard.writeText(checkout.data.brCode);
    toast.success("Código Pix copiado");
  };

  return (
    <div className="space-y-4 text-center">
      <img src={checkout.data.brCodeBase64} alt="QR Code Pix" className="ring-line mx-auto size-48 rounded-md ring-1" />
      <p className="text-ink-3 text-xs">Escaneie com o app do seu banco ou copie o código abaixo.</p>
      <Button variant="secondary" className="w-full" onClick={() => void copy()}>
        <Copy aria-hidden /> Copiar código Pix
      </Button>
      <p className="text-ink-3 text-xs">Assim que o pagamento for confirmado, o acesso libera sozinho aqui.</p>
    </div>
  );
}

function BoletoPanel({ plan, planPrice }: { plan: BillingPlan; planPrice: string }) {
  const checkout = useCheckoutBoleto();
  const [taxId, setTaxId] = useState("");
  // O boleto pode levar até 2 dias úteis para compensar após o pagamento.
  useBillingStatus({ refetchInterval: checkout.data ? 15000 : false });

  if (!checkout.data) {
    const digits = taxId.replace(/\D/g, "");
    return (
      <div className="space-y-3">
        <Input
          inputMode="numeric"
          placeholder="CPF ou CNPJ"
          value={taxId}
          maxLength={18}
          onChange={(e) => setTaxId(formatTaxId(e.target.value.replace(/\D/g, "").slice(0, 14)))}
          aria-label="CPF ou CNPJ"
        />
        <Button
          className="w-full"
          loading={checkout.isPending}
          disabled={!isValidTaxId(digits)}
          onClick={() => checkout.mutate({ taxId: digits, plan }, { onError: (err) => toast.error(userMessage(err)) })}
        >
          Gerar boleto de {planPrice}
        </Button>
      </div>
    );
  }

  const copy = async () => {
    await navigator.clipboard.writeText(checkout.data.barCode);
    toast.success("Linha digitável copiada");
  };

  return (
    <div className="space-y-4 text-center">
      <p className="bg-surface-2 text-ink-2 ring-line rounded-md px-3 py-2 font-mono text-xs break-all ring-1">
        {checkout.data.barCode}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="secondary" className="w-full sm:w-0 sm:flex-1" onClick={() => void copy()}>
          <Copy aria-hidden /> Copiar linha digitável
        </Button>
        <a
          href={checkout.data.url}
          target="_blank"
          rel="noreferrer"
          className="ring-line hover:bg-surface-2 inline-flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium ring-1 sm:w-0 sm:flex-1"
        >
          <ExternalLink aria-hidden className="size-4" /> Ver boleto
        </a>
      </div>
      <p className="text-ink-3 text-xs">
        Após o pagamento, a compensação pode levar até 2 dias úteis. O acesso libera sozinho aqui.
      </p>
    </div>
  );
}

function redirect(url: string) {
  window.location.href = url;
}

/** Escolha entre Mensal e Anual antes da forma de pagamento. O Anual vem marcado: é o destaque. */
export function PlanPicker({
  value,
  onChange,
  prices,
}: {
  value: BillingPlan;
  onChange: (plan: BillingPlan) => void;
  prices: ReturnType<typeof planPrices>;
}) {
  const options: { plan: BillingPlan; name: string; price: string; note: string; badge?: string }[] = [
    {
      plan: "ANNUAL",
      name: "Anual",
      price: `${formatBRL(prices.annual)}/ano`,
      note: `Equivale a ${formatBRL(prices.annualPerMonth)} por mês · 12 meses de acesso`,
      badge: prices.savingsPercent > 0 ? `${prices.savingsPercent}% de economia` : undefined,
    },
    {
      plan: "MONTHLY",
      name: "Mensal",
      price: `${formatBRL(prices.monthly)}/mês`,
      note: "30 dias de acesso por pagamento",
    },
  ];
  return (
    <div role="radiogroup" aria-label="Plano" className="mb-6 grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const checked = value === o.plan;
        return (
          <button
            key={o.plan}
            type="button"
            role="radio"
            aria-checked={checked}
            data-plan={o.plan}
            onClick={() => onChange(o.plan)}
            className={cn(
              "bg-surface relative flex flex-col items-start gap-1 rounded-lg p-4 text-left transition-shadow",
              checked ? "ring-accent ring-2" : "ring-line hover:ring-line-strong ring-1",
            )}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="text-ink text-sm font-medium">{o.name}</span>
              {o.badge && <Badge tone="accent">{o.badge}</Badge>}
            </span>
            <span className="num text-ink text-lg font-semibold">{o.price}</span>
            <span className="text-ink-2 text-xs">{o.note}</span>
          </button>
        );
      })}
    </div>
  );
}

export function CheckoutOptions() {
  const status = useBillingStatus();
  const [plan, setPlan] = useState<BillingPlan>("ANNUAL");
  const [method, setMethod] = useState<"pix" | "boleto" | "card" | "subscription" | null>(null);
  const card = useCheckoutCard();
  const subscription = useCheckoutSubscription();

  const prices = planPrices(status.data);
  const isAnnual = plan === "ANNUAL";
  const planPrice = formatBRL(isAnnual ? prices.annual : prices.monthly);
  const unit = isAnnual ? "ano" : "mês";
  const grants = isAnnual ? "libera 12 meses" : "libera 30 dias";

  const choosePlan = (next: BillingPlan) => {
    // Pix ou boleto já gerados são do plano anterior: volta à escolha da forma de pagamento.
    if (next !== plan) setMethod(null);
    setPlan(next);
  };

  return (
    <>
      <PlanPicker value={plan} onChange={choosePlan} prices={prices} />
      <div className="grid gap-4 sm:grid-cols-2">
        {/* flex-col + CardFooter: os botões dos dois cartões ficam na mesma linha. */}
        <Card tone="highlight" badge="Recomendado" className="flex flex-col">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Repeat className="text-ink-3 size-4" aria-hidden /> Cartão com recorrência
              </span>
            }
            description={`${planPrice}/${unit} · renova sozinho a cada ${unit}`}
          />
          <CardBody className="pb-3 sm:pb-3">
            <ul className="text-ink-2 space-y-1.5 text-xs">
              <li className="flex items-center gap-2">
                <Check className="text-positive size-3.5 shrink-0" aria-hidden /> Não volta para o Grátis por esquecimento
              </li>
              <li className="flex items-center gap-2">
                <Check className="text-positive size-3.5 shrink-0" aria-hidden /> Cancele quando quiser, sem multa
              </li>
            </ul>
          </CardBody>
          <CardFooter>
            <Button
              className="w-full"
              // Segue "carregando" depois do sucesso: o redirect para a AbacatePay ainda vai acontecer.
              loading={subscription.isPending || (method === "subscription" && subscription.isSuccess)}
              onClick={() => {
                setMethod("subscription");
                subscription.mutate(plan, {
                  onSuccess: (data) => redirect(data.url),
                  onError: (err) => toast.error(userMessage(err)),
                });
              }}
            >
              Assinar com cartão
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <CreditCard className="text-ink-3 size-4" aria-hidden /> Cartão
              </span>
            }
            description={`${planPrice} · ${grants}`}
          />
          <CardFooter className="pt-4">
            <Button
              variant="secondary"
              className="w-full"
              loading={card.isPending || (method === "card" && card.isSuccess)}
              onClick={() => {
                setMethod("card");
                card.mutate(plan, {
                  onSuccess: (data) => redirect(data.url),
                  onError: (err) => toast.error(userMessage(err)),
                });
              }}
            >
              Pagar com cartão
            </Button>
          </CardFooter>
        </Card>

        <Card className={method === "pix" ? "ring-accent ring-2" : undefined}>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <QrCode className="text-ink-3 size-4" aria-hidden /> Pix
              </span>
            }
            description={`${planPrice} · ${grants}`}
          />
          <CardBody>
            {method === "pix" ? (
              <PixPanel plan={plan} planPrice={planPrice} />
            ) : (
              <Button variant="secondary" className="w-full" onClick={() => setMethod("pix")}>
                Pagar com Pix
              </Button>
            )}
          </CardBody>
        </Card>

        <Card className={method === "boleto" ? "ring-accent ring-2" : undefined}>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Barcode className="text-ink-3 size-4" aria-hidden /> Boleto
              </span>
            }
            description={`${planPrice} · ${grants}`}
          />
          <CardBody>
            {method === "boleto" ? (
              <BoletoPanel plan={plan} planPrice={planPrice} />
            ) : (
              <Button variant="secondary" className="w-full" onClick={() => setMethod("boleto")}>
                Pagar com boleto
              </Button>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
