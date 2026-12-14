import { jsonLdHtml } from "../structured-data";

/** <script type="application/ld+json"> no HTML do servidor (recomendação do guia de JSON-LD do Next). */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />;
}
