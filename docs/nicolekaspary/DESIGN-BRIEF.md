# Nicole Kaspary — Maquiadora de Noivas · Design Brief

Rota: `/clientes/nicolekaspary/lp1` · Código: `components/site-nicolekaspary/` · Rota/metadados: `app/clientes/nicolekaspary/`

## Conceito

**Campanha, não convite.** O site trata Nicole como uma casa de beleza com personalidade de grife: preto e branco, tipografia monumental, fotografia como protagonista e muito espaço negativo. O casamento é o contexto, não a estética: sem florais, script, dourado ou rosa.

Palavras de direção: *High fashion · Beauty · Presence · Identity · Desire.*

## Referências → princípios → decisões

| Referência | Princípio extraído | Onde aparece no site |
|---|---|---|
| Balenciaga | Força tipográfica, minimalismo radical, nada de ornamento | H1 condensado em caixa-alta ocupando a largura; header de uma linha; botões retangulares sem raio |
| Louis Vuitton | Coleções apresentadas como editoriais | Portfólio "Selected Brides" com legendas numeradas (N° 01…) e serviços apresentados como "coleção" |
| Saint Laurent | Contraste preto/branco cinematográfico | Alternância de superfícies pretas (hero, experiência, planejamento, agendamento) e papel (#F4F4F2) |
| Loewe | Composição inesperada | "KASPARY" gigante atravessado pelo retrato (The Artist); linhas do H2 deslocadas em "O extraordinário…" |
| Jil Sander / The Row | Silêncio, precisão, espaço negativo | Margens de até 80px, corpo de texto em coluna estreita deslocada, linhas de 1px no lugar de cards |
| Awwwards / Godly | Movimento preciso e sem excesso | Revelação por máscara de linha e de palavra, clip-path nas fotos, animações ligadas à rolagem via CSS |
| Imagem de referência enviada (moodboard) | Letras monumentais sobrepostas à foto; mobile pensado para a vertical | Sobreposição retrato × "KASPARY"; composição mobile própria (grid de 6 colunas, assimetrias diferentes do desktop) |

Nenhum asset dessas marcas é usado.

## Tipografia

**Archivo Variable** (Google Fonts, licença OFL), uma família com três vozes, todas pelo eixo de largura (`wdth` 62–125):

- **Display** — `font-stretch: 62%`, peso 760, caixa-alta, entrelinha 0.84. Os títulos monumentais.
- **Texto** — largura 100%, pesos 300–400. Leitura e manifesto (light, tracking negativo).
- **Rótulos** — `font-stretch: 125%`, peso 500–600, caixa-alta, tracking 0.16em. Navegação, CTAs, legendas.

Por quê: dá a imponência de uma neo-grotesca condensada de moda (no registro de Druk/Neue Haas) sem licença comercial, com contraste interno em uma única família, um único arquivo variável (WOFF2) e consistência total. As larguras dos títulos foram **medidas** (em em) e os tamanhos calculados para nunca cortar: ex. o rodapé usa `(100vw − 2·margem) ÷ 5.91`.

## Cor

`#080808` preto · `#111111` preto 2 · `#242424` grafite · `#6D6D6B` cinza sobre claro (5.2:1) · `#8C8C8A` cinza sobre escuro (6.1:1) · `#D8D8D8` · `#F4F4F2` papel · `#FFFFFF`.
Sem cor de destaque. As fotografias mantêm suas cores naturais.

## Grid e ritmo

- Desktop: 12 colunas, margem `clamp(20px, 5.4vw, 80px)`, gap `clamp(12px, 1.7vw, 28px)`.
- Mobile: 6 colunas próprias (permite assimetrias 5/6, 3+3 deslocado, full-bleed), não empilhamento do desktop.
- Cada seção tem composição própria: manifesto (tipografia pura), grid assimétrico, sobreposição, lista de pilares em escala, coleção com foto fixa, coluna fixa com progresso, acordeão, encerramento monumental, rodapé-wordmark.

## Movimento

Curvas: `cubic-bezier(.22,1,.36,1)` (entradas) e `cubic-bezier(.65,0,.35,1)` (estado). Tempos 220 / 520 / 1100ms.

1. Hero — linhas do H1 sobem por máscara (CSS puro, sem bloquear conteúdo); luz de estúdio respira ao fundo; saída do hero ligada à rolagem (translate + fade).
2. Hero → Filosofia — a página branca "abre" para full-bleed (`clip-path` ligado à rolagem).
3. Manifesto — revelação palavra por palavra; "REVELAR." em condensado.
4. Portfólio — clip-path vertical em ritmos alternados; galeria imersiva com transição direcional e gesto de arrastar.
5. The Artist — retrato revelado por clip sobre o "KASPARY".
6. Experience — títulos dos pilares "acendem" conforme entram na tela.
7. Planning — desktop: coluna fixa com foto que troca por clip-path, contador 01–04 e barra de progresso; mobile: sequência vertical.
8. FAQ — acordeão com `grid-template-rows` e ícone +/−.
9. Menu — cortina fullscreen com links em escala que sobem em cascata.

Sem scroll hijacking, preloader, cursor customizado ou hover obrigatório. `prefers-reduced-motion` desliga tudo (conteúdo sempre visível). Sem JS, nada fica escondido.

## Fotografia (estado atual)

Não há acervo autorizado no projeto. Cada espaço de foto é uma **moldura reservada**: fundo de estúdio monocromático com cruz de registro e a legenda "Fotografia em curadoria". É uma escolha honesta (não simula fotos nem usa imagens de terceiros ou de IA). Quando as fotos chegarem, basta preencher `src` em `content.ts`.
