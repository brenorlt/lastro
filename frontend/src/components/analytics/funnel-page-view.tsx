"use client";

import { useEffect } from "react";
import { type FunnelEventName, trackFunnel } from "@/lib/analytics";

/** Conta a abertura da página no funil anônimo (uma vez por aba). Não renderiza nada. */
export function FunnelPageView({ event }: { event: FunnelEventName }) {
  useEffect(() => {
    trackFunnel(event);
  }, [event]);
  return null;
}
