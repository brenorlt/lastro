import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const m = vi.hoisted(() => ({ subscription: vi.fn(), card: vi.fn(), pix: vi.fn() }));
vi.mock("../api", () => {
  const mutation = (fn: ReturnType<typeof vi.fn>) => ({ mutate: fn, isPending: false, isSuccess: false, data: undefined });
  return {
    useBillingStatus: () => ({ data: { status: "FREE", planPrice: "25.00", annualPrice: "175.00" } }),
    useCheckoutSubscription: () => mutation(m.subscription),
    useCheckoutCard: () => mutation(m.card),
    useCheckoutPix: () => mutation(m.pix),
    useCheckoutBoleto: () => mutation(vi.fn()),
  };
});

import { CheckoutOptions } from "../components/checkout-options";

describe("CheckoutOptions", () => {
  beforeEach(() => Object.values(m).forEach((fn) => fn.mockReset()));

  it("começa no Anual, com o equivalente mensal e a economia", () => {
    render(<CheckoutOptions />);
    expect(screen.getByRole("radio", { name: /Anual/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/14,58 por mês/)).toBeInTheDocument();
    expect(screen.getByText("42% de economia")).toBeInTheDocument();
    expect(screen.getAllByText(/libera 12 meses/)).toHaveLength(3);
  });

  it("manda o plano escolhido em cada checkout", async () => {
    render(<CheckoutOptions />);
    await userEvent.click(screen.getByRole("button", { name: "Assinar com cartão" }));
    expect(m.subscription).toHaveBeenCalledWith("ANNUAL", expect.anything());

    await userEvent.click(screen.getByRole("radio", { name: /Mensal/ }));
    expect(screen.getAllByText(/libera 30 dias/)).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: "Pagar com cartão" }));
    expect(m.card).toHaveBeenCalledWith("MONTHLY", expect.anything());

    await userEvent.click(screen.getByRole("button", { name: "Pagar com Pix" }));
    await userEvent.click(screen.getByRole("button", { name: /Gerar Pix de/ }));
    expect(m.pix).toHaveBeenCalledWith("MONTHLY", expect.anything());
  });
});
