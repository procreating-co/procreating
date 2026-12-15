# Nicole Kaspary — Direção de arte (V2)

V1 (11 seções, menu, numeração, muito texto) fica recuperável no git (commit `b39ca95`).
A V2 é um reset: escura, mínima, editorial, cinematográfica.

## Referências analisadas (`~/Desktop/nicole-k`, não publicadas)
- 3 moodboards P&B: retratos em close com luz dura, feixes de luz diagonais, tecido/véu, lírio, grão, preto profundo.
- Mockup mobile: retrato P&B em tela cheia, quase nenhuma interface.
- Julien Vallon: contraste de escala (foto gigante × foto pequena), interface mínima.
- Alaïa mobile: imagem domina, texto discreto, um link de agendamento.
- Referência de fonte: grotesca fina + didone de alto contraste sobre preto.
- Fotos reais: perfil da Nicole e dois registros P&B de noivas (usados no site).

## Sistema
- Tipografia: **Bodoni Moda** (didone, eixo óptico, normal/itálico) nos títulos; **Inter Tight** 300–500 no texto. Testadas contra Geist e Instrument Serif + Hanken Grotesk no hero real; a didone foi a única com personalidade de moda sem soar romântica.
- Paleta: #050505 / #080808 / #111111 / #FFFFFF / #B8B8B8. Fotos em cor natural. Sem gradientes, sombras, vidro ou dourado.
- Sem menu, sem numeração, sem rótulos em inglês repetidos, sem CTA fixo. Dois convites para a reunião (hero e final).

## Sequência
1. Filme P&B em tela cheia + H1 "Seu grande dia merece sua melhor versão." + "Maquiagem para noivas que sonham alto."
2. "Selected Brides." gigante → a primeira foto se abre de um recorte até a tela cheia com a rolagem (momento-assinatura) → sequência assimétrica, ampliação imersiva.
3. "Nicole Kaspary." cruzando o retrato + uma frase.
4. "A tua beleza. Sob medida." (título fixo no desktop) + 3 itens expansíveis + 4 etapas em uma linha.
5. "Por quem viveu." só com relatos reais (hoje oculta).
6. "Vamos falar sobre o teu casamento?" monumental + CTA + 3 perguntas.

## Movimento
Máscara por linha nos títulos, revelação de imagem a partir do preto (clip-path), abertura do portfólio guiada pela rolagem (CSS scroll-driven, sem sequestro de rolagem), microinteração do CTA (linha recolhe, seta avança). Tudo desligado com `prefers-reduced-motion`; o site continua completo sem animação e sem JS.
