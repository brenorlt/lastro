import type { Metadata } from "next";
import { AiConnectorSection } from "@/features/marketing/components/ai-connector-section";
import { BankStrip } from "@/features/marketing/components/bank-strip";
import { ComparisonSection } from "@/features/marketing/components/comparison-section";
import { FaqSection } from "@/features/marketing/components/faq-section";
import { FeaturesBento } from "@/features/marketing/components/features-bento";
import { FinalCtaSection } from "@/features/marketing/components/final-cta-section";
import { HeroSection } from "@/features/marketing/components/hero-section";
import { HowItWorksSection } from "@/features/marketing/components/how-it-works-section";
import { PricingSection } from "@/features/marketing/components/pricing-section";
import { ProblemSection } from "@/features/marketing/components/problem-section";
import { JsonLd } from "@/features/marketing/components/json-ld";
import { NetWorthEquationSection } from "@/features/marketing/components/net-worth-equation-section";
import { ProfilesSection } from "@/features/marketing/components/profiles-section";
import { SecuritySection } from "@/features/marketing/components/security-section";
import { TestimonialsSection } from "@/features/marketing/components/testimonials-section";
import { TRIAL_DAYS } from "@/features/marketing/data";
import { pageMetadata } from "@/features/marketing/page-metadata";
import { softwareApplicationJsonLd } from "@/features/marketing/structured-data";
import { FunnelPageView } from "@/components/analytics/funnel-page-view";

const TITLE = "Lastro — Seu patrimônio líquido de verdade, numa tela só";
const DESCRIPTION = `Contas, cartões, gastos e investimentos juntos, com as dívidas descontadas: veja quanto você realmente tem. Importe o extrato de qualquer banco sem entregar a senha. ${TRIAL_DAYS} dias grátis, sem cartão.`;

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

/**
 * Ordem pensada para conversão: promessa + prova (hero com seletor de produto e faixa de fatos) →
 * compatibilidade (bancos) → dor → perfis → a conta do patrimônio → produto (bento + índice de recursos) →
 * IA (painel inverso) → passos → comparação → depoimentos (só se houver reais) → objeção de segurança →
 * preço → dúvidas → último empurrão.
 * Tudo é Server Component; o JS da página é o header, o seletor de produto do hero, analytics e consentimento.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={softwareApplicationJsonLd} />
      <FunnelPageView event="LANDING_VIEW" />
      <HeroSection />
      <BankStrip />
      <ProblemSection />
      <ProfilesSection />
      <NetWorthEquationSection />
      <FeaturesBento />
      <AiConnectorSection />
      <HowItWorksSection />
      <ComparisonSection />
      <TestimonialsSection />
      <SecuritySection />
      <PricingSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
