# Roteiro: Lastro, a construção técnica do site

**Formato:** site aberto ao vivo, rolando de cima para baixo. Cada seção da landing vira um gancho para
uma decisão técnica. **Duração:** cerca de 8 min, mais perguntas.

---

## 0. Abertura (30 s)

**Tela:** hero da landing.

> "Este é o Lastro, um app de finanças pessoais. Vamos mostrar como o site foi construído, seguindo a
> própria página."

**Stack (um slide ou só falar):**
Next.js 16 + React 19 + TypeScript + Tailwind 4 no front · NestJS + Prisma + PostgreSQL na API ·
Vercel (front) e Railway (API, em Docker).

---

## 1. Rolando a landing (5 min)

| Seção na tela | O que falar (técnico, uma frase) |
| --- | --- |
| **Hero** | A página inteira é **Server Component**: o HTML chega pronto do servidor. O mockup do painel usa os componentes reais do app, e o gráfico é um `path` SVG calculado no servidor: zero JS de gráfico. |
| **Header** | Um dos **3 únicos componentes com JavaScript** da página (menu mobile). Os outros dois são o analytics e a correção de âncoras. |
| **Faixa de bancos** | Logos via `next/image` (formato e tamanho otimizados); os arquivos pesados ficaram de fora. |
| **Problema / Recursos** | A partir daqui as seções usam `content-visibility: auto`: o navegador pula layout e pintura do que ainda não apareceu na tela. |
| **Seção de IA** | A conversa é animada **só com CSS**. Cada exemplo usa uma ferramenta que existe de verdade no conector MCP do backend. |
| **Clique no menu** (ex.: "Planos") | O `content-visibility` estima alturas, então o salto por âncora caía no lugar errado. Um componente renderiza tudo durante o salto e fixa as alturas reais. |
| **Comparação / Segurança** | Conteúdo vem de um arquivo de dados (`data.ts`) com uma regra: **nada que não exista no código**. Sem depoimentos ou números inventados. |
| **Preço** | Preço e dias de teste são constantes que espelham o backend (7 dias, R$ 25), então não divergem. |
| **FAQ** | Acordeão com `<details>`/`<summary>` nativo do HTML: abre e fecha sem nenhum JavaScript, e é acessível por padrão. |
| **CTA final** | Os botões têm `data-cta="..."`; o analytics registra qual seção converteu, **só com consentimento** e sem capturar nada digitado. |

**Ao final da rolagem, abrir o site no modo celular (DevTools):**
> "É responsivo, com tokens de cor do Design System e contraste medido pelo WCAG (mínimo 4,5:1)."

---

## 2. Resultado de performance (1 min)

**Tela:** slide com a tabela (ou DevTools → Network).

| Decisão | Ganho |
| --- | --- |
| Server Components + só 3 componentes client | Landing quase sem JS |
| Recharts (~122 KB gzip) carregado só nas telas que têm gráfico | ~450 → ~327 KB de JS nessas telas; a landing não carrega a biblioteca |
| Fonte Newsreader auto-hospedada, só os pesos usados | Fontes pré-carregadas: 321 → 203 KB |
| Providers do app (React Query etc.) fora do layout raiz | A landing não carrega o estado do app logado |

**SEO:** título, descrição, Open Graph e URL canônica por página; `robots.txt` e `sitemap.xml` gerados
pelo Next.

---

## 3. Por trás do site (1 min 30)

**Tela:** este diagrama.

```text
Navegador ──HTTPS──▶ Next.js (Vercel) ──/api/* rewrite──▶ NestJS (Railway, Docker) ──Prisma──▶ PostgreSQL
                                                          │
                                         AbacatePay · Resend · brapi · Claude/Codex (MCP)
```

> "O navegador só fala com uma origem: chama `/api` no próprio Next, que repassa para a API. Os cookies
> ficam first-party e não há CORS. Na API, toda requisição passa por rate limit, autenticação,
> verificação de assinatura e validação, e responde sempre no mesmo formato. Login com token de 15
> minutos em memória e refresh em cookie `httpOnly`, trocado a cada uso. Dinheiro é `Decimal`, nunca
> float. Pagamentos pela AbacatePay chegam por webhook."

---

## 4. Fechamento (30 s)

**Tela:** CTA final.

> "Resumindo: HTML pronto no servidor, quase nenhum JavaScript, conteúdo só com o que é verdade e uma
> API única por trás. Obrigado."

---

## Perguntas prováveis

- **Por que Server Components na landing?** Menos JS = carrega mais rápido = converte mais, e o HTML
  completo ajuda no SEO.
- **Por que NestJS separado e não as API Routes do Next?** O domínio é grande (24 módulos); o NestJS
  dá módulos, guards e validação prontos, e a API pode ser publicada e escalada à parte.
- **Por que o token não fica no localStorage?** Um script injetado leria. Em memória some com a aba, e o
  refresh fica num cookie que o JavaScript não acessa.
- **Por que webpack e não Turbopack?** O Turbopack gerou ~40 KB a mais de JS na landing.

## Checklist

- [ ] Abrir o site uns 2 min antes (pode haver cold start).
- [ ] DevTools pronto no modo responsivo.
- [ ] Plano B sem internet: o port estático em `port/` (rodar `python3 -m http.server 8090 -d port`
      e abrir http://localhost:8090). Só os links de cadastro/entrar precisam de internet.
