import { CNPJ, CONTACT_EMAIL, FOUNDER_NAME, SITE_NAME, SITE_URL } from "@/config/site";
import { ANNUAL_PRICE, FREE_LIMITS, MONTHLY_PRICE, TRIAL_DAYS } from "./data";

/**
 * Dados estruturados (schema.org, JSON-LD). Só fatos verificáveis: as ofertas são as reais do
 * produto (três planos, preços e teste espelham data.ts e o backend). Sem avaliações nem notas.
 */
export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organizacao`,
  name: SITE_NAME,
  alternateName: "Lastro Finance",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon.svg`,
  email: CONTACT_EMAIL,
  taxID: CNPJ,
  founder: { "@type": "Person", name: FOUNDER_NAME },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: CONTACT_EMAIL,
    availableLanguage: "pt-BR",
  },
};

export const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  inLanguage: "pt-BR",
  description:
    "Gestão financeira pessoal que junta contas, cartões, gastos e investimentos e mostra o patrimônio líquido, com as dívidas descontadas. Importação de extratos OFX e CSV, sem conectar o banco.",
  publisher: { "@id": `${SITE_URL}/#organizacao` },
  offers: [
    {
      "@type": "Offer",
      name: "Grátis",
      price: "0.00",
      priceCurrency: "BRL",
      url: `${SITE_URL}/#planos`,
      description: `Plano grátis para sempre, com até ${FREE_LIMITS.accounts} contas, ${FREE_LIMITS.cards} cartão, ${FREE_LIMITS.importsPerMonth} importação por mês e ${FREE_LIMITS.goals} meta. Todo cadastro começa com ${TRIAL_DAYS} dias de tudo liberado, sem cartão de crédito.`,
    },
    {
      "@type": "Offer",
      name: "Mensal",
      price: MONTHLY_PRICE.toFixed(2),
      priceCurrency: "BRL",
      url: `${SITE_URL}/#planos`,
      description: "Todos os recursos, cobrança mensal.",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: MONTHLY_PRICE.toFixed(2),
        priceCurrency: "BRL",
        billingDuration: "P1M",
        unitText: "mês",
      },
    },
    {
      "@type": "Offer",
      name: "Anual",
      price: ANNUAL_PRICE.toFixed(2),
      priceCurrency: "BRL",
      url: `${SITE_URL}/#planos`,
      description: "Todos os recursos, cobrança anual (12 meses de acesso).",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: ANNUAL_PRICE.toFixed(2),
        priceCurrency: "BRL",
        billingDuration: "P1Y",
        unitText: "ano",
      },
    },
  ],
};

/** JSON.stringify não escapa "<": troca por < para o conteúdo nunca fechar o <script>. */
export function jsonLdHtml(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
