# Posts do Instagram

Artes do feed (1080×1350, retrato 4:5) feitas em HTML com o Design System do Lastro
(tokens de `frontend/src/app/globals.css`, Newsreader nos títulos, Geist no resto). Como a landing,
os posts usam a paleta clara da marca (`<html class="light">`); a classe `dark` continua em `base.css`.

| Arquivo | Tema | Tema visual |
|---|---|---|
| `01-cada-real.html` | Importar extrato e ver o mês, sem senha do banco | claro |
| `02-numa-tela-so.html` | Contas, cartões, metas, reserva, importação e preço | claro |
| `03-numa-conversa.html` | Conector para Claude e Codex | claro |

## Foto de perfil

1080×1080; o Instagram recorta em círculo e mostra de 32 a 320 px.

| Arquivo | Visual |
|---|---|
| `perfil-verde.html` | **Recomendada.** Fundo verde-escuro (`#244C4E`) inteiro, "L" branco e linha lima. Legível até em 32 px. |
| `perfil-claro.html` | O LogoMark do site (quadrado verde) sobre o canvas claro. Fica pequeno nos tamanhos menores. |

As formas vêm de `frontend/src/components/brand/logo.tsx`; se o logo mudar lá, atualize aqui.

## Gerar os PNGs

```bash
./render.sh                 # todos, em out/ (perfil-* sai em 1080×1080)
./render.sh 02-*.html       # só um
```

Usa o `chrome-headless-shell` que o Playwright instala em `~/Library/Caches/ms-playwright`
(se faltar: `npx playwright install chromium-headless-shell`).

## Regras do texto

- Só fatos que existem no produto (7 dias grátis, R$ 25/mês, OFX/CSV, Claude e Codex, as
  ferramentas reais do conector). Nada de número de clientes, depoimento ou integração inventada.
- Valores e conversas das telas são exemplos: o rodapé diz "Valores/Conversas ilustrativos".
- Inspiração em padrões de outras marcas, nunca cópia de texto, layout ou ilustração.

Fontes em `fonts/` (Newsreader e Geist, licença OFL).
