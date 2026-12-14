import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

/**
 * O site institucional é indexável; a área logada, o fluxo de conta e as rotas técnicas nunca.
 * Disallow só tira do rastreio: as telas privadas também mandam noindex no próprio layout.
 */
const PRIVATE_PATHS = [
  "/api/",
  "/painel",
  "/lancamentos",
  "/contas",
  "/cartoes",
  "/categorias",
  "/orcamento",
  "/metas",
  "/reserva",
  "/planejamento",
  "/investimentos",
  "/patrimonio",
  "/relatorios",
  "/notificacoes",
  "/perfil",
  "/assinatura",
  "/onboarding",
  "/admin",
  "/conectar",
  "/logout",
  "/recuperar-senha",
  "/redefinir-senha",
  "/verificar-email",
  "/design-system",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
