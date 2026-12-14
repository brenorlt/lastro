import robots from "../robots";
import sitemap from "../sitemap";
import { jsonLdHtml, softwareApplicationJsonLd } from "@/features/marketing/structured-data";
import { ANNUAL_PRICE, MONTHLY_PRICE } from "@/features/marketing/data";

describe("sitemap e robots", () => {
  it("lista todas as páginas públicas, inclusive /sobre, e nenhuma área logada", () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    expect(paths).toEqual(expect.arrayContaining(["/", "/sobre", "/cadastro", "/termos", "/privacidade"]));
    expect(paths).not.toContain("/painel");
    expect(paths).not.toContain("/entrar");
  });

  it("libera o site e bloqueia a área logada", () => {
    const [rule] = [robots().rules].flat();
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toEqual(expect.arrayContaining(["/painel", "/api/", "/assinatura", "/design-system"]));
    expect(rule.disallow).not.toContain("/sobre");
  });
});

describe("JSON-LD", () => {
  it("traz as três ofertas reais: Grátis, Mensal (P1M) e Anual (P1Y)", () => {
    const offers = softwareApplicationJsonLd.offers;
    expect(offers.map((o) => [o.name, o.price])).toEqual([
      ["Grátis", "0.00"],
      ["Mensal", MONTHLY_PRICE.toFixed(2)],
      ["Anual", ANNUAL_PRICE.toFixed(2)],
    ]);
    expect(offers.every((o) => o.priceCurrency === "BRL")).toBe(true);
    expect(offers[1].priceSpecification?.billingDuration).toBe("P1M");
    expect(offers[2].priceSpecification?.billingDuration).toBe("P1Y");
  });

  it("escapa < para o conteúdo nunca fechar a tag <script>", () => {
    expect(jsonLdHtml({ name: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});
