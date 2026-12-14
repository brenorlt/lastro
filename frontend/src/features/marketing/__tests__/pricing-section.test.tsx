import { render, screen, within } from "@testing-library/react";
import { PricingSection } from "../components/pricing-section";
import { ANNUAL_MONTHLY_EQUIVALENT, ANNUAL_PRICE, ANNUAL_SAVINGS_PERCENT, MONTHLY_PRICE, PLANS } from "../data";

describe("PricingSection", () => {
  it("mostra os três planos, com o Anual em destaque", () => {
    const { container } = render(<PricingSection />);
    const cards = [...container.querySelectorAll<HTMLElement>("[data-plan]")];

    expect(cards.map((c) => c.dataset.plan)).toEqual(["gratis", "mensal", "anual"]);
    expect(cards.filter((c) => c.dataset.featured === "true").map((c) => c.dataset.plan)).toEqual(["anual"]);

    const annual = within(cards[2]);
    expect(annual.getByText(/Equivale a R\$\s14,58 por mês/)).toBeInTheDocument();
    expect(annual.getByText(`${ANNUAL_SAVINGS_PERCENT}% de economia`)).toBeInTheDocument();
  });

  it("não fala mais em plano único nem em ausência de versão limitada", () => {
    render(<PricingSection />);
    expect(screen.queryByText(/plano só|plano único|sem versão limitada/i)).not.toBeInTheDocument();
  });
});

describe("constantes de preço", () => {
  it("Anual equivale a R$ 14,58/mês, 42% abaixo de 12 meses do Mensal", () => {
    expect(MONTHLY_PRICE).toBe(25);
    expect(ANNUAL_PRICE).toBe(175);
    expect(ANNUAL_MONTHLY_EQUIVALENT.replace(/\s/g, " ")).toBe("R$ 14,58");
    expect(ANNUAL_SAVINGS_PERCENT).toBe(42);
    expect(PLANS.map((p) => p.price)).toEqual([0, 25, 175]);
  });
});
