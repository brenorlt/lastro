import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FACTS, FactsStrip } from "../components/facts-strip";
import { FEATURE_LINKS, FeatureIndex } from "../components/feature-index";
import { FeaturesBento } from "../components/features-bento";
import { HEADER_LINKS, MarketingHeader } from "../components/marketing-header";
import { NetWorthEquationSection } from "../components/net-worth-equation-section";
import { PROFILES, ProfilesSection } from "../components/profiles-section";
import { DEMO_NET_WORTH } from "../data";

describe("NetWorthEquationSection (cartões de contexto)", () => {
  it("mostra ativos − passivos = patrimônio com os valores do painel de demonstração", () => {
    const { container } = render(<NetWorthEquationSection />);
    expect(container.querySelector("#patrimonio-liquido")).toBeInTheDocument();
    const term = (k: string) => container.querySelector<HTMLElement>(`[data-term="${k}"]`)!;
    expect(within(term("ativos")).getByText("271.900")).toBeInTheDocument();
    expect(within(term("passivos")).getByText("43.150")).toBeInTheDocument();
    expect(within(term("patrimonio")).getByText("228.750")).toBeInTheDocument();
    expect(DEMO_NET_WORTH.assets - DEMO_NET_WORTH.liabilities).toBeCloseTo(DEMO_NET_WORTH.netWorth, 2);
  });

  it("lê os operadores por extenso e marca os valores como fictícios", () => {
    const { container } = render(<NetWorthEquationSection />);
    expect(screen.getByText("menos")).toHaveClass("sr-only");
    expect(screen.getByText("é igual a")).toHaveClass("sr-only");
    expect(container.querySelector("[data-demo-note]")).toHaveTextContent(/fictícios do painel de demonstração/);
  });

  it("latão só no número do patrimônio, sobre o card inverso", () => {
    const { container } = render(<NetWorthEquationSection />);
    const result = container.querySelector<HTMLElement>('[data-term="patrimonio"]')!;
    expect(result.className).toMatch(/bg-surface-inverse/);
    expect(within(result).getByText("228.750").className).toMatch(/text-brass-on-inverse/);
    const others = container.querySelectorAll(
      '[data-term="ativos"] [class*="brass"], [data-term="passivos"] [class*="brass"]',
    );
    expect(others).toHaveLength(0);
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

describe("FeatureIndex (grade de recursos)", () => {
  it("lista os oito recursos reais", () => {
    render(<FeatureIndex />);
    expect(FEATURE_LINKS.map((f) => f.title)).toEqual([
      "Orçamento",
      "Metas",
      "Cartões",
      "Reserva",
      "Investimentos",
      "Projeções",
      "Importação de extrato",
      "Conector de IA",
    ]);
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
  });

  it("cada link aponta para uma âncora que existe na landing; sem âncora, não é link", () => {
    const { container } = render(
      <>
        <FeaturesBento />
        <section id="ia" />
      </>,
    );
    const links = [...container.querySelectorAll<HTMLAnchorElement>('a[data-nav="recursos"]')];
    expect(links).toHaveLength(FEATURE_LINKS.filter((f) => f.href).length);
    for (const a of links) {
      expect(container.querySelector(a.getAttribute("href")!)).toBeInTheDocument();
    }
    const investimentos = container.querySelector<HTMLElement>('[data-feature="Investimentos"]')!;
    expect(investimentos.querySelector("a")).toBeNull();
  });
});

describe("ProfilesSection (cartões por perfil)", () => {
  it("mostra os seis perfis atendidos hoje, sem latão", () => {
    const { container } = render(<ProfilesSection />);
    expect(PROFILES.map((p) => p.name)).toEqual([
      "Vim da planilha",
      "Invisto em várias corretoras",
      "Quero sair das dívidas",
      "Estou montando a reserva",
      "Uso Claude ou Codex",
      "Quero metas com número",
    ]);
    expect(container.querySelectorAll("[data-profile]")).toHaveLength(6);
    for (const p of PROFILES) expect(screen.getByRole("heading", { name: p.name, level: 3 })).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/brass/);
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
