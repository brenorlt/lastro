import { type Query, useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { api } from "@/services/api-client";
import { useAuthStore } from "@/stores/auth-store";
import type { BillingPlan, BillingStatus, BoletoCheckout, HostedCheckout, PixCheckout } from "@/types/billing";

export const billingKeys = { status: ["billing-status"] as const };

export const billingApi = {
  status: () => api.get<BillingStatus>("/billing/status"),
  checkoutPix: (plan: BillingPlan) => api.post<PixCheckout>("/billing/checkout/pix", { plan }),
  checkoutBoleto: (taxId: string, plan: BillingPlan) =>
    api.post<BoletoCheckout>("/billing/checkout/boleto", { taxId, plan }),
  checkoutCard: (plan: BillingPlan) => api.post<HostedCheckout>("/billing/checkout/card", { plan }),
  checkoutSubscription: (plan: BillingPlan) => api.post<HostedCheckout>("/billing/checkout/subscription", { plan }),
  cancelSubscription: () => api.post<null>("/billing/cancel-subscription"),
  extendTrial: () => api.post<BillingStatus>("/billing/trial-extension"),
};

export function useBillingStatus(options?: {
  refetchInterval?: number | false | ((query: Query<BillingStatus>) => number | false);
}) {
  return useQuery({
    queryKey: billingKeys.status,
    queryFn: async () => (await billingApi.status()).data,
    // A sessão (login/renovação) já traz a assinatura: a primeira tela não espera outro pedido.
    // Fica "fresca" pelo staleTime padrão a partir do momento em que chegou.
    initialData: () => useAuthStore.getState().billing ?? undefined,
    initialDataUpdatedAt: () => useAuthStore.getState().billingAt ?? undefined,
    refetchInterval: options?.refetchInterval,
  });
}

export function useCheckoutPix() {
  return useMutation({ mutationFn: async (plan: BillingPlan) => (await billingApi.checkoutPix(plan)).data });
}

export function useCheckoutBoleto() {
  return useMutation({
    mutationFn: async ({ taxId, plan }: { taxId: string; plan: BillingPlan }) =>
      (await billingApi.checkoutBoleto(taxId, plan)).data,
  });
}

export function useCheckoutCard() {
  return useMutation({ mutationFn: async (plan: BillingPlan) => (await billingApi.checkoutCard(plan)).data });
}

export function useCheckoutSubscription() {
  return useMutation({
    mutationFn: async (plan: BillingPlan) => (await billingApi.checkoutSubscription(plan)).data,
  });
}

export function useCancelSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billingApi.cancelSubscription,
    onSuccess: () => qc.invalidateQueries({ queryKey: billingKeys.status }),
  });
}

/** Recuperação de trial vencido: 7 dias extras, uma vez por conta. */
export function useExtendTrial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => (await billingApi.extendTrial()).data,
    onSuccess: (status) => {
      qc.setQueryData(billingKeys.status, status);
      // A sessão guarda a assinatura como semente do status: mantém igual ao servidor.
      useAuthStore.setState({ billing: status, billingAt: Date.now() });
    },
  });
}
