import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { track } from "@/lib/analytics";
import { HeroNetWorthCalculator } from "../components/hero-net-worth-calculator";
import { netWorthFrom } from "../net-worth-calculator";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

describe("netWorthFrom", () => {
  it("soma contas e investimentos e desconta as dívidas", () => {
    expect(netWorthFrom({ cash: "12400", invested: "38000", debts: "6850" })).toEqual({
      assets: 50400,
      liabilities: 6850,
      netWorth: 43550,
    });
  });

  it("trata campo vazio ou inválido como zero e aceita patrimônio negativo", () => {
    expect(netWorthFrom({ cash: "", invested: "invalid", debts: "1500.5" })).toEqual({
      assets: 0,
      liabilities: 1500.5,
      netWorth: -1500.5,
    });
  });
});

describe("HeroNetWorthCalculator", () => {
  beforeEach(() => vi.mocked(track).mockClear());

  const netWorthText = () => screen.getByText("Patrimônio líquido").closest("section")!.textContent;

  it("começa com valores de exemplo avisados como exemplo", () => {
    render(<HeroNetWorthCalculator />);
    expect(screen.getByText("Valores de exemplo. Troque pelos seus números")).toBeInTheDocument();
    expect(netWorthText()).toMatch(/R\$\s43\.550,00/);
    expect(screen.queryByRole("link", { name: /Acompanhar no Lastro/ })).not.toBeInTheDocument();
  });

  it("refaz a conta com os números digitados e registra o uso uma vez, sem valores", async () => {
    const user = userEvent.setup();
    render(<HeroNetWorthCalculator />);

    await user.clear(screen.getByLabelText("Em contas"));
    await user.type(screen.getByLabelText("Em contas"), "1000");
    await user.clear(screen.getByLabelText("Dívidas"));

    expect(netWorthText()).toMatch(/R\$\s39\.000,00/);
    expect(screen.getByText("Nada do que você digita sai do seu navegador")).toBeInTheDocument();
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("calculator_use", { section: "hero" });
    expect(screen.getByRole("link", { name: /Acompanhar no Lastro/ })).toHaveAttribute("href", "/cadastro");
  });
});
