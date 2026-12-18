import { render, screen } from "@testing-library/react";
import { useUiStore } from "@/stores/ui-store";
import { DeltaLine, StatTile } from "../stat-tile";

describe("StatTile", () => {
  it("mostra a variação com a cor certa: despesa caindo é boa notícia", () => {
    render(<DeltaLine delta={{ value: -12, goodWhen: "down" }} />);
    const line = screen.getByText(/menos que o mês anterior/).closest("p");
    expect(line).toHaveTextContent("12% menos que o mês anterior");
    expect(line).toHaveClass("text-positive");
  });

  it("receita caindo fica vermelha", () => {
    render(<DeltaLine delta={{ value: -4 }} />);
    expect(screen.getByText(/menos/).closest("p")).toHaveClass("text-negative");
  });

  it("subida com rótulo próprio", () => {
    render(<DeltaLine delta={{ value: 8.6, label: "que em março" }} />);
    expect(screen.getByText(/mais/)).toHaveTextContent("9% mais que em março");
  });

  it("variação zero diz que não mudou", () => {
    render(<DeltaLine delta={{ value: 0.3 }} />);
    expect(screen.getByText("Sem variação")).toHaveClass("text-ink-3");
  });

  it("size sm usa número menor e padding fixo", () => {
    const { container } = render(<StatTile size="sm" label="Despesas" value={4210} />);
    expect(container.firstChild).toHaveClass("p-4");
    expect(container.firstChild).not.toHaveClass("sm:p-5");
  });

  it("StatTile.Skeleton avisa que está carregando", () => {
    render(<StatTile.Skeleton footer="progress" />);
    expect(screen.getByLabelText("Carregando")).toHaveAttribute("aria-busy", "true");
  });

  it("display mostra um número que não é dinheiro, com a cor do tone", () => {
    render(<StatTile size="sm" label="Rentabilidade %" display="−3,2%" tone="negative" />);
    expect(screen.getByText("−3,2%")).toHaveClass("text-negative", "num");
  });

  it("value em dinheiro some no modo privacidade; display continua visível", () => {
    useUiStore.setState({ privacyMode: true });
    render(
      <>
        <StatTile label="Receitas" value={9800} />
        <StatTile label="Taxa de poupança" display="22,0%" />
      </>,
    );
    expect(screen.getByLabelText("Valor oculto")).toBeInTheDocument();
    expect(screen.getByText("22,0%")).toBeInTheDocument();
    useUiStore.setState({ privacyMode: false });
  });
});
