import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeroProductTabs, type HeroTab } from "../components/hero-product-tabs";

const TABS: HeroTab[] = ["Painel", "Extrato", "Cartões", "Metas", "Conversa com IA"].map((label, i) => ({
  id: `t${i}`,
  label,
  icon: <span aria-hidden>•</span>,
  caption: `Legenda ${label}`,
  panel: <p>Cena {label}</p>,
}));

const panelOf = (name: string) => {
  const tab = screen.getByRole("tab", { name });
  return document.getElementById(tab.getAttribute("aria-controls")!)!;
};

describe("HeroProductTabs", () => {
  it("monta tablist, tabs e tabpanels ligados por ARIA", () => {
    render(<HeroProductTabs tabs={TABS} />);
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["•Painel", "•Extrato", "•Cartões", "•Metas", "•Conversa com IA"]);
    for (const t of tabs) {
      const panel = document.getElementById(t.getAttribute("aria-controls")!)!;
      expect(panel).toHaveAttribute("role", "tabpanel");
      expect(panel).toHaveAttribute("aria-labelledby", t.id);
    }
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs.slice(1).every((t) => t.getAttribute("aria-selected") === "false")).toBe(true);
    // Foco itinerante: só a aba ativa entra na ordem do Tab.
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1, -1]);
  });

  it("todas as cenas vêm no HTML; só a ativa fica visível", () => {
    render(<HeroProductTabs tabs={TABS} />);
    expect(screen.getByText("Cena Extrato")).toBeInTheDocument();
    expect(panelOf("Painel")).not.toHaveAttribute("aria-hidden");
    expect(panelOf("Extrato")).toHaveAttribute("aria-hidden", "true");
    expect(panelOf("Extrato").className).toMatch(/invisible/);
  });

  it("troca de painel e de legenda ao clicar", async () => {
    const user = userEvent.setup();
    render(<HeroProductTabs tabs={TABS} />);
    await user.click(screen.getByRole("tab", { name: "Cartões" }));
    expect(screen.getByRole("tab", { name: "Cartões" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Painel" })).toHaveAttribute("aria-selected", "false");
    expect(panelOf("Cartões")).not.toHaveAttribute("aria-hidden");
    expect(panelOf("Cartões").className).toMatch(/animate-tab-in/);
    expect(panelOf("Painel")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Legenda Cartões");
  });

  it("navega pelas setas, Home e End, com ciclo nas pontas", async () => {
    const user = userEvent.setup();
    render(<HeroProductTabs tabs={TABS} />);
    await user.tab();
    expect(screen.getByRole("tab", { name: "Painel" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Extrato" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Extrato" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Conversa com IA" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Painel" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Conversa com IA" })).toHaveFocus();

    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Painel" })).toHaveAttribute("aria-selected", "true");
  });

  it("não troca sozinho (sem rotação automática)", () => {
    vi.useFakeTimers();
    render(<HeroProductTabs tabs={TABS} />);
    vi.advanceTimersByTime(30_000);
    expect(screen.getByRole("tab", { name: "Painel" })).toHaveAttribute("aria-selected", "true");
    vi.useRealTimers();
  });
});
