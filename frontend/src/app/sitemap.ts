import type { MetadataRoute } from "next";
import { PUBLIC_PAGES, SITE_URL } from "@/config/site";

/** Todas as páginas públicas indexáveis (lista única em config/site.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((p) => ({
    url: p.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}
