/**
 * Dados institucionais do site, num lugar só: SEO (metadata, sitemap, robots, JSON-LD),
 * rodapé, páginas legais e /sobre leem daqui. Trocar o e-mail ou a URL é mudar uma linha.
 */

/** Origem pública, sem barra no fim. Em produção vem de NEXT_PUBLIC_SITE_URL (https://lastrofinance.com). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100").replace(/\/+$/, "");

export const SITE_NAME = "Lastro";

/** Caixa de contato e do encarregado de dados (LGPD). Precisa existir no domínio antes do deploy. */
export const CONTACT_EMAIL = "contato@lastrofinance.com";

export const CNPJ = "54.798.718/0001-02";

export const FOUNDER_NAME = "Breno Lopes";

/**
 * Páginas públicas e indexáveis: alimentam o sitemap e o allow do robots. /entrar e as outras telas
 * de (auth) ficam fora (noindex no layout); /cadastro é a exceção, com robots próprio na página.
 */
export const PUBLIC_PAGES = [
  { path: "/", changeFrequency: "monthly", priority: 1 },
  { path: "/sobre", changeFrequency: "yearly", priority: 0.6 },
  { path: "/cadastro", changeFrequency: "yearly", priority: 0.6 },
  { path: "/privacidade", changeFrequency: "yearly", priority: 0.3 },
  { path: "/termos", changeFrequency: "yearly", priority: 0.3 },
] as const;
