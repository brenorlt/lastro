import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { ApiError } from "@/services/api-error";
import { notifyPlanError, usePlanGate } from "@/stores/plan-gate-store";
import type { BillingStatus } from "@/types/billing";

const nav = vi.hoisted(() => ({ pathname: "/painel", replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ replace: nav.replace, push: nav.push }),
}));

const billing = vi.hoisted(() => ({ data: undefined as BillingStatus | undefined }));
vi.mock("../api", () => ({
  useBillingStatus: () => ({ data: billing.data, isPending: false }),
}));

import { BillingGate, PaidRouteGate } from "../components/billing-gate";

const status = (s: Partial<BillingStatus>): BillingStatus => ({
  status: "FREE",
  plan: null,
  trialEndsAt: "2026-12-01T00:00:00.000Z",
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  hasRecurringSubscription: false,
  planPrice: "25.00",
  annualPrice: "175.00",
  ...s,
});

function wrap(children: ReactNode) {
  const qc = new QueryClient();
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("BillingGate", () => {
  beforeEach(() => {
    nav.pathname = "/painel";
    nav.replace.mockReset();
    nav.push.mockReset();
    act(() => usePlanGate.getState().dismiss());
  });

  it("no Grátis não redireciona, mostra o aviso discreto e o conteúdo", () => {
    billing.data = status({ status: "FREE" });
    render(wrap(<BillingGate>painel</BillingGate>));

    expect(nav.replace).not.toHaveBeenCalled();
    expect(screen.getByText("painel")).toBeInTheDocument();
    expect(screen.getByTestId("free-plan-banner")).toHaveAttribute("href", "/assinatura");
  });

  it("CANCELLED (legado) se comporta como Grátis", () => {
    billing.data = status({ status: "CANCELLED" });
    render(wrap(<BillingGate>painel</BillingGate>));
    expect(nav.replace).not.toHaveBeenCalled();
    expect(screen.getByTestId("free-plan-banner")).toBeInTheDocument();
  });

  it("BLOCKED continua indo para /assinatura", () => {
    billing.data = status({ status: "BLOCKED" });
    render(wrap(<BillingGate>painel</BillingGate>));
    expect(nav.replace).toHaveBeenCalledWith("/assinatura");
    expect(screen.queryByText("painel")).not.toBeInTheDocument();
  });

  it("com acesso pago não mostra o aviso do Grátis", () => {
    billing.data = status({ status: "ACTIVE", plan: "ANNUAL" });
    render(wrap(<BillingGate>painel</BillingGate>));
    expect(screen.queryByTestId("free-plan-banner")).not.toBeInTheDocument();
  });

  it("PLAN_LIMIT da API abre o modal que leva a /assinatura", async () => {
    billing.data = status({ status: "FREE" });
    render(wrap(<BillingGate>painel</BillingGate>));

    act(() =>
      notifyPlanError(
        new ApiError("PLAN_LIMIT", 403, "No plano Grátis você pode ter até 2 contas", [
          { field: "accounts", message: "limite" },
        ]),
      ),
    );

    expect(await screen.findByText("Você chegou ao limite do plano Grátis")).toBeInTheDocument();
    expect(screen.getByText(/contas não têm limite/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ver planos" }));
    expect(nav.push).toHaveBeenCalledWith("/assinatura");
    expect(usePlanGate.getState().error).toBeNull();
  });

  it("PLAN_REQUIRED abre o modal; outros erros não", async () => {
    billing.data = status({ status: "FREE" });
    render(wrap(<BillingGate>painel</BillingGate>));

    act(() => notifyPlanError(new ApiError("NOT_FOUND", 404, "Não encontrado")));
    expect(usePlanGate.getState().error).toBeNull();

    act(() => notifyPlanError(new ApiError("PLAN_REQUIRED", 403, "Recurso dos planos pagos")));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});

describe("PaidRouteGate", () => {
  it("no Grátis troca uma tela paga por um convite", () => {
    billing.data = status({ status: "FREE" });
    nav.pathname = "/relatorios";
    render(wrap(<PaidRouteGate>relatórios</PaidRouteGate>));
    expect(screen.queryByText("relatórios")).not.toBeInTheDocument();
    expect(screen.getByText("Recurso dos planos Mensal e Anual")).toBeInTheDocument();
  });

  it("no Grátis deixa as telas liberadas em paz", () => {
    billing.data = status({ status: "FREE" });
    nav.pathname = "/contas";
    render(wrap(<PaidRouteGate>contas</PaidRouteGate>));
    expect(screen.getByText("contas")).toBeInTheDocument();
  });

  it("no teste mostra as telas pagas normalmente", () => {
    billing.data = status({ status: "TRIALING" });
    nav.pathname = "/relatorios";
    render(wrap(<PaidRouteGate>relatórios</PaidRouteGate>));
    expect(screen.getByText("relatórios")).toBeInTheDocument();
  });
});
