# Nicole Kaspary — Direção de arte (V3)

V1 = inovação (commit `b39ca95`) · V2 = minimalismo (`5defb89`, `6cf7552`) · **V3 = as duas juntas**.
A V3 mantém a estética da V2 e recupera a inteligência de interação da V1, sem a poluição dela. As duas versões anteriores continuam recuperáveis pelo git.

## Referências analisadas (`~/Desktop/nicole-k`, não publicadas)
- Moodboards P&B → escalas fotográficas contrastantes, close de detalhe, panorâmica, preto profundo entre as imagens.
- Julien Vallon → fotografia grande + fotografia pequena sobre a própria imagem ampliada e desfocada (visualização do portfólio), contador "01 / 02".
- Referência de fonte → títulos em escada (linhas em alinhamentos diferentes, pesos contrastantes) — H1, "Selected Brides.", "Nicole Kaspary.".
- Mockup mobile → CTA como barra fina com seta, linha vertical de rolagem, retrato em tela cheia.
- Alaïa mobile → "serviços" como fotografia principal com seletor simples abaixo.

## Sistema (preservado da V2)
- Tipografia: **Jost** (títulos, 200 + 400 como acento) e **Inter Tight** (texto). Mesmas famílias e arquivos da V2.
- Paleta: #050505 / #080808 / #111111 / #FFFFFF / #B8B8B8 (+ #8C8C8C para estados inativos, contraste AA). Retrato exibido em P&B.
- Sem menu, sem CTA fixo, sem eyebrows, sem manifesto/pilares. Numeração só onde informa posição (serviços 01/03, etapas 01–04, galeria 01/02).

## Recuperado da V1 (funcional) × descartado (decorativo)
- Recuperado: seletor de serviços que troca a fotografia; planejamento com fotografia fixa + contador + progresso; galeria assimétrica em escalas diferentes; carrossel de relatos (preparado, oculto).
- Descartado: molduras-placeholder, manifesto, pilares, rótulos "N°", monogramas, textos longos, menu.

## Sequência
1. Hero de campanha: filme P&B, H1 "A expressão / máxima da / tua beleza." em escada, subheadline + CTA.
2. **Ativação 01 — Campaign transition**: ao rolar, o filme se fecha numa janela vertical, a primeira fotografia sobe dentro dela e "Selected Brides." se compõe ao redor (difference blend).
3. Portfólio editorial: detalhe ao lado da frase, vertical com espaço negativo, panorâmica que sangra; cada formato com sua revelação. Visualização ampliada com continuidade (FLIP a partir do recorte), toque, teclado.
4. Nicole: página de revista — retrato P&B, nome atravessando a imagem em sentidos opostos com a rolagem.
5. **Ativação 02 — Interactive services**: abas acessíveis; a fotografia troca por cortina direcional, o nome do serviço sobe na imagem. Mobile: foto + seletor em linhas largas + gesto.
6. **Ativação 03 — Beauty journey** ("Antes do grande dia."): desktop com fotografia fixa que se abre de uma janela a cada etapa, numeral gigante, marcadores 01–04 navegáveis; mobile com carrossel nativo por toque, setas e marcadores.
7. "Por quem viveu." — só com relatos reais (hoje oculta).
8. Conversa: título monumental, CTA em barra que se preenche, 3 perguntas. Rodapé discreto com crédito.

## Movimento
Técnicas diferentes por momento: máscara (sombra animada só com transform) na abertura do filme, timeline de rolagem nomeada no palco sticky, clip-path por formato no portfólio, deriva paralaxe dentro dos recortes, translate oposto no nome, cortina direcional nos serviços, janela que se abre na jornada, view-timeline inline no carrossel. Sem sequestro de rolagem. `prefers-reduced-motion` e navegadores sem scroll-driven animations recebem a sequência estática completa.
