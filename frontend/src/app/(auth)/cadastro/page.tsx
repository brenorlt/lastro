import type { Metadata } from "next";
import { FunnelPageView } from "@/components/analytics/funnel-page-view";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { RegisterForm } from "@/features/auth/components/register-form";

import { TRIAL_DAYS } from "@/features/marketing/data";
import { pageMetadata } from "@/features/marketing/page-metadata";

// Única tela de (auth) indexável (o layout é noindex): é o destino de todos os CTAs da landing.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Criar conta",
    description: `Crie sua conta no Lastro: ${TRIAL_DAYS} dias com tudo liberado, sem cartão de crédito, e depois o plano Grátis se você não assinar. Veja seu patrimônio líquido de verdade: contas, gastos e investimentos numa tela só.`,
    path: "/cadastro",
  }),
  robots: { index: true, follow: true },
};

export default function RegisterPage() {
  return (
    <>
      <FunnelPageView event="SIGNUP_VIEW" />
      <AuthHeading
        title="Crie sua conta"
        description={`${TRIAL_DAYS} dias com tudo liberado, sem cartão. Depois, siga no plano Grátis ou assine.`}
      />
      <RegisterForm />
    </>
  );
}
