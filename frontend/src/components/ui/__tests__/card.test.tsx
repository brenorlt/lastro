import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Link from "next/link";
import { vi } from "vitest";
import { Card, CardAction, CardFooter, cardVariants } from "../primitives";

describe("Card", () => {
  it("sem propriedades mantém as classes de sempre", () => {
    expect(cardVariants({})).toBe("rounded-xl bg-surface shadow-sm ring-1 ring-line");
    render(<Card data-testid="c">Oi</Card>);
    expect(screen.getByTestId("c")).toHaveClass("rounded-xl", "bg-surface", "shadow-sm", "ring-1", "ring-line");
  });

  it("gera as classes de cada variante", () => {
    render(
      <>
        <Card data-testid="hl" tone="highlight" />
        <Card data-testid="sk" tone="sunken" />
        <Card data-testid="pd" padding="lg" />
        <Card data-testid="ia" interactive />
      </>,
    );
    expect(screen.getByTestId("hl")).toHaveClass("relative", "ring-2", "ring-accent");
    const sunken = screen.getByTestId("sk");
    expect(sunken).toHaveClass("bg-surface-sunken", "shadow-none", "ring-0");
    expect(sunken).not.toHaveClass("bg-surface");
    expect(screen.getByTestId("pd")).toHaveClass("p-5", "sm:p-6");
    expect(screen.getByTestId("ia")).toHaveClass("group", "relative", "hover:shadow-card-hover");
  });

  it("className de quem usa vence a variante", () => {
    render(<Card data-testid="c" padding="md" className="p-8" />);
    const el = screen.getByTestId("c");
    expect(el).toHaveClass("p-8");
    expect(el).not.toHaveClass("p-5");
  });

  it("notice desenha a faixa lateral, escondida dos leitores de tela", () => {
    render(<Card data-testid="c" tone="notice">Aviso</Card>);
    const stripe = screen.getByTestId("c").querySelector('[data-slot="card-stripe"]');
    expect(stripe).toHaveAttribute("aria-hidden");
    expect(stripe).toHaveClass("bg-brass");
  });

  it("mostra o badge no topo", () => {
    render(<Card tone="highlight" badge="Recomendado" />);
    expect(screen.getByText("Recomendado")).toHaveClass("absolute", "-top-3");
  });

  it("Card.Skeleton avisa que está carregando", () => {
    render(<Card.Skeleton rows={2} />);
    expect(screen.getByLabelText("Carregando")).toHaveAttribute("aria-busy", "true");
  });

  it("CardFooter com borda ganha a linha superior", () => {
    render(<CardFooter data-testid="f" bordered />);
    expect(screen.getByTestId("f")).toHaveClass("mt-auto", "border-t", "pt-4");
  });
});

describe("CardAction", () => {
  it("é focável por teclado e chama o onClick", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Card interactive>
        <CardAction onClick={onClick}>Nubank</CardAction>
      </Card>,
    );
    const button = screen.getByRole("button", { name: "Nubank" });
    expect(button).toHaveAttribute("type", "button");
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toHaveClass("after:absolute", "after:inset-0", "focus-visible:after:ring-2");
  });

  it("com asChild vira o link, sem type", () => {
    render(
      <CardAction asChild>
        <Link href="/cartoes/1">Inter Black</Link>
      </CardAction>,
    );
    const link = screen.getByRole("link", { name: "Inter Black" });
    expect(link).toHaveAttribute("href", "/cartoes/1");
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveClass("after:absolute");
  });
});
