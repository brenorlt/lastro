"use client";

import { useEffect, useRef } from "react";
import { trackPurchaseOnce } from "@/lib/analytics";
import type { BillingStatus } from "@/types/billing";
import { analyticsPlan, planPrices } from "../plan";

/**
 * Funil: dispara "purchase" quando a assinatura vira ACTIVE diante da pessoa — depois de um
 * status diferente nesta tela (Pix/boleto confirmados pelo polling) ou na volta do checkout
 * de cartão (?pago=1), quando o webhook pode ter chegado antes da página abrir.
 */
export function PurchaseEvent({
  status,
  returnedFromCheckout,
}: {
  status?: BillingStatus;
  returnedFromCheckout: boolean;
}) {
  const previous = useRef<BillingStatus["status"] | null>(null);
  useEffect(() => {
    if (!status) return;
    const becameActive = previous.current !== null && previous.current !== "ACTIVE";
    previous.current = status.status;
    if (status.status !== "ACTIVE" || !status.currentPeriodEnd) return;
    if (!becameActive && !returnedFromCheckout) return;
    const plan = status.plan ?? "MONTHLY";
    const prices = planPrices(status);
    trackPurchaseOnce(status.currentPeriodEnd, plan === "ANNUAL" ? prices.annual : prices.monthly, analyticsPlan(plan));
  }, [status, returnedFromCheckout]);
  return null;
}
