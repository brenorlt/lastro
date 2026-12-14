import type { Metadata } from "next";

/**
 * Metadata completa de uma página pública: title, description, canonical, Open Graph e Twitter.
 * Quando a página declara openGraph/twitter, o Next não herda a imagem de app/opengraph-image.tsx,
 * então ela entra aqui explicitamente. Use em toda página pública nova.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Lastro — seu patrimônio líquido de verdade, numa tela só",
};

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** true na home: o título já traz a marca e não leva o sufixo "· Lastro". */
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · Lastro`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}
