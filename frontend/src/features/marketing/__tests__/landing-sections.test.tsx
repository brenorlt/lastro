import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FACTS, FactsStrip } from "../components/facts-strip";
import { HEADER_LINKS, MarketingHeader } from "../components/marketing-header";
import { DEMO_NET_WORTH } from "../data";

describe("DEMO_NET_WORTH (prévia do painel)", () => {
  it("fecha a conta: ativos − passivos = patrimônio", () => {
    expect(DEMO_NET_WORTH.assets - DEMO_NET_WORTH.liabilities).toBeCloseTo(DEMO_NET_WORTH.netWorth, 2);
  });
});

describe("FactsStrip", () => {
  it("mostra quatro fatos verificáveis, sem número de usuários nem prazo de teste", () => {
    render(<FactsStrip />);
    const items = within(screen.getByRole("list", { name: "Fatos sobre o Lastro" })).getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual([
      "Nenhuma senha de banco é pedida",
      "Importa OFX e CSV de qualquer banco",
      "Plano Grátis para sempre",
      "Cancele quando quiser",
    ]);
    expect(FACTS).toHaveLength(4);
    expect(document.body.textContent).not.toMatch(/usuários|7 dias/);
  });
});

describe("MarketingHeader (navbar flutuante)", () => {
  it("tem cinco links: Produto, IA, Segurança, Preço e Perguntas", () => {
    render(<MarketingHeader />);
    expect(HEADER_LINKS.map((l) => l.label)).toEqual(["Produto", "IA", "Segurança", "Preço", "Perguntas"]);
    const [desktop] = screen.getAllByRole("navigation", { name: "Principal" });
    expect(
      within(desktop!)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(["Produto", "IA", "Segurança", "Preço", "Perguntas"]);
    expect(screen.queryByRole("link", { name: "Comparativo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Como funciona" })).not.toBeInTheDocument();
  });

  it("abre o menu mobile e fecha com Esc, devolvendo o foco ao botão", async () => {
    const user = userEvent.setup();
    render(<MarketingHeader />);
    const toggle = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveFocus();
  });
});
