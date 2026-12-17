import { render, screen, within } from "@testing-library/react";
import { PricingSection } from "../components/pricing-section";
import {
  ANNUAL_MONTHLY_EQUIVALENT,
  ANNUAL_PRICE,
  ANNUAL_SAVINGS,
  ANNUAL_SAVINGS_PERCENT,
  MONTHLY_PRICE,
  PLANS,
  PRICING_GUARANTEES,
} from "../data";

describe("PricingSection", () => {
  it("mostra os três planos, com o Anual em destaque", () => {
    const { container } = render(<PricingSection />);
    const cards = [...container.querySelectorAll<HTMLElement>("[data-plan]")];

    expect(cards.map((c) => c.dataset.plan)).toEqual(["gratis", "mensal", "anual"]);
    expect(cards.filter((c) => c.dataset.featured === "true").map((c) => c.dataset.plan)).toEqual(["anual"]);

    const annual = within(cards[2]!);
    expect(annual.getByText(/Equivale a R\$\s14,58 por mês/)).toBeInTheDocument();
    expect(annual.getByText("Economize R$ 125 por ano")).toBeInTheDocument();
  });

  it("o Anual é o único card inverso, e sem latão", () => {
    const { container } = render(<PricingSection />);
    const cards = [...container.querySelectorAll<HTMLElement>("[data-plan]")];
    const inverse = cards.filter((c) => c.className.includes("bg-surface-inverse"));
    expect(inverse.map((c) => c.dataset.plan)).toEqual(["anual"]);
    expect(container.innerHTML).not.toMatch(/brass/);
  });

  it("não usa mais a economia em porcentagem nem preço riscado", () => {
    const { container } = render(<PricingSection />);
    expect(screen.queryByText(/% de economia/)).not.toBeInTheDocument();
    expect(container.querySelector("s, del")).toBeNull();
  });

  it("mostra a faixa de garantias abaixo dos cards", () => {
    const { container } = render(<PricingSection />);
    const strip = container.querySelector<HTMLElement>("[data-guarantees]")!;
    expect(strip).toBeInTheDocument();
    for (const g of [
      "Pix, boleto ou cartão",
      "Sem fidelidade",
      "Seus dados ficam guardados se você voltar ao Grátis",
    ]) {
      expect(within(strip).getByText(g)).toBeInTheDocument();
    }
    expect(PRICING_GUARANTEES).toHaveLength(3);
  });

  it("mantém os CTAs com data-cta para o GA4", () => {
    const { container } = render(<PricingSection />);
    const ctas = [...container.querySelectorAll<HTMLElement>("[data-cta]")].map((a) => a.dataset.cta);
    expect(ctas).toEqual(["planos-gratis", "planos-mensal", "planos-anual"]);
  });

  it("não fala mais em plano único nem em ausência de versão limitada", () => {
    render(<PricingSection />);
    expect(screen.queryByText(/plano só|plano único|sem versão limitada/i)).not.toBeInTheDocument();
  });
});

describe("constantes de preço", () => {
  it("Anual equivale a R$ 14,58/mês e economiza R$ 125 sobre 12 meses do Mensal (42%)", () => {
    expect(MONTHLY_PRICE).toBe(25);
    expect(ANNUAL_PRICE).toBe(175);
    expect(ANNUAL_MONTHLY_EQUIVALENT.replace(/\s/g, " ")).toBe("R$ 14,58");
    expect(ANNUAL_SAVINGS).toBe(125);
    expect(ANNUAL_SAVINGS_PERCENT).toBe(42);
    expect(PLANS.map((p) => p.price)).toEqual([0, 25, 175]);
  });
});
