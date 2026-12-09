/**
 * Proposta para restaurantes — BIBLIOTECA de mídias, tipos e conteúdos padrão.
 * A configuração de cada proposta (nome do restaurante, quantidades, feed, WhatsApp…) mora em
 * `config.ts`, que monta uma `PropostaRestaurante` a partir destes padrões.
 *
 * PROCEDÊNCIA DAS MÍDIAS — cada mídia declara `origem`, e a página rotula sozinha:
 *  - "autoral":      trabalho real da Procreating (sem rótulo de ressalva);
 *  - "referencia":   referência criativa de terceiros;
 *  - "ilustrativo":  imagem ilustrativa.
 * Hoje NÃO há material gastronômico autoral no projeto: as imagens `ilustrativo-*` são quadros
 * recortados (sem legendas/logos) do repertório de referências do Nikō (`public/videos/nikoba`),
 * vídeos de terceiros. As `ilustrativo-amador-*` são essas mesmas imagens propositalmente
 * degradadas, para a comparação de posicionamento (o prato é o mesmo; muda a apresentação).
 */

export type Origem = "autoral" | "referencia" | "ilustrativo";

export type Midia = { src: string; alt: string; origem: Origem };

export type Video = {
  src: string;
  /** Pôster exibido antes do play (evita baixar o vídeo para mostrar a capa). */
  poster: string;
  titulo: string;
  origem: Origem;
  formato: "vertical" | "horizontal";
};

export const ROTULO_ORIGEM: Record<Origem, string | null> = {
  autoral: null,
  referencia: "Referência criativa · não é trabalho da Procreating",
  ilustrativo: "Imagem ilustrativa",
};

export const SITE_URL = "https://procreating.vercel.app";
export const ROTA_BASE = "/proposta/restaurantes";

export const pad2 = (n: number) => String(n).padStart(2, "0");

// ────────────────────────────────────────────────────────────────────────────────────────────
// Imagens
// ────────────────────────────────────────────────────────────────────────────────────────────

const ilus = (nome: string, alt: string): Midia => ({
  src: `/images/restaurantes/ilustrativo-${nome}.jpg`,
  alt,
  origem: "ilustrativo",
});

export const IMG = {
  almocoMesa: ilus("almoco-mesa", "Bandeja de almoço servida em mesa amarela ao ar livre"),
  areaExterna: ilus("area-externa", "Cadeiras de alumínio sendo organizadas na área externa"),
  azulejos: ilus("azulejos", "Detalhe de azulejos em tons de terracota e preto"),
  bartender: ilus("bartender", "Bartender preparando um drink na coqueteleira"),
  castanhas: ilus("castanhas", "Castanhas sendo selecionadas em uma bandeja de inox"),
  corte: ilus("corte", "Mãos cortando ingredientes sobre a tábua"),
  cozinhaAberta: ilus("cozinha-aberta", "Cozinheiro trabalhando na cozinha aberta"),
  degustacao: ilus("degustacao", "Equipe provando uma receita no balcão"),
  detalheMesa: ilus("detalhe-mesa", "Prato de cerâmica com borda pintada à mão"),
  drinkEspuma: ilus("drink-espuma", "Drink com espuma servido em copo alto"),
  drink: ilus("drink", "Drink claro servido sobre o balcão"),
  encontro: ilus("encontro", "Amigos conversando à mesa junto à janela"),
  entrevista: ilus("entrevista", "Dois sócios à mesa, provando uma receita da casa"),
  fogo: ilus("fogo", "Frigideira sobre a chama do fogão"),
  heroPoster: ilus("hero-poster", "Equipe preparando o salão antes da abertura"),
  ingrediente: ilus("ingrediente", "Mãos descascando uma castanha"),
  jantarVelas: ilus("jantar-velas", "Mesa de jantar com taças e vela acesa"),
  loucas: ilus("loucas", "Pratos de louça estampada sobre a toalha"),
  massaFresca: ilus("massa-fresca", "Prato de massa fresca com folhas de sálvia"),
  mesaPosta: ilus("mesa-posta", "Talheres sendo posicionados ao lado de uma rosa"),
  pratoFundo: ilus("prato-fundo", "Prato fundo com massa e verduras"),
  pratosMesa: ilus("pratos-mesa", "Pratos para compartilhar servidos na mesa de madeira"),
  salaoNoite: ilus("salao-noite", "Salão à meia-luz com arandelas acesas"),
  salaoPreparo: ilus("salao-preparo", "Equipe preparando o salão antes da abertura"),
  xarope: ilus("xarope", "Xarope sendo dosado em um béquer sobre a balança"),
} satisfies Record<string, Midia>;

/** Versões "amadoras" das mesmas imagens (mesmo prato, apresentação sem direção). */
export const AMADOR = {
  bartender: ilus("amador-bartender", "Foto saturada e mal enquadrada do bartender"),
  cozinhaAberta: ilus("amador-cozinha-aberta", "Foto desbotada da cozinha"),
  drinkEspuma: ilus("amador-drink-espuma", "Foto tremida e amarelada do drink"),
  jantarVelas: ilus("amador-jantar-velas", "Foto pequena da mesa, com bordas brancas"),
  massaFresca: ilus("amador-massa-fresca", "Foto inclinada e estourada da massa"),
  pratosMesa: ilus("amador-pratos-mesa", "Foto inclinada e esverdeada dos pratos"),
  salaoNoite: ilus("amador-salao-noite", "Foto escura e granulada do salão"),
  /** Mesmo enquadramento da versão tratada — usadas nos comparadores antes/depois. */
  massaFrescaPlano: ilus("amador-massa-fresca-plano", "A mesma massa, sem direção de luz e cor"),
  pratosMesaPlano: ilus("amador-pratos-mesa-plano", "Os mesmos pratos, sem direção de luz e cor"),
} satisfies Record<string, Midia>;

// ────────────────────────────────────────────────────────────────────────────────────────────
// Vídeos de referência (terceiros) — hospedados em `public/videos/nikoba`
// ────────────────────────────────────────────────────────────────────────────────────────────

const ref = (arquivo: string, titulo: string, poster: string, formato: Video["formato"]): Video => ({
  src: `/videos/nikoba/${arquivo}.mp4`,
  poster,
  titulo,
  origem: "referencia",
  formato,
});

export const VID = {
  casa: ref("ref-casa-ambiente", "Ambiente e atmosfera da casa", IMG.salaoNoite.src, "horizontal"),
  cozinha: ref("ref-cozinha-gesto", "Do gesto ao prato", IMG.fogo.src, "horizontal"),
  cardapio: ref("ref-cardapio-avia", "O cardápio, de perto", IMG.pratoFundo.src, "horizontal"),
  bar: ref("ref-cardapio-souffle", "O bar e os drinks", IMG.drinkEspuma.src, "vertical"),
  detalhes: ref("ref-casa-detalhes", "A casa, nos detalhes", IMG.azulejos.src, "vertical"),
  almoco: ref("ref-almoco-lunchdeal", "Almoço ao ar livre", IMG.almocoMesa.src, "horizontal"),
} satisfies Record<string, Video>;

// ────────────────────────────────────────────────────────────────────────────────────────────
// Frentes criativas (usadas no mapa editorial do pilar "Estratégia")
// ────────────────────────────────────────────────────────────────────────────────────────────

export type FrenteId = "cardapio" | "casa" | "experiencia" | "pessoas" | "processos";
export type Frente = { id: FrenteId; titulo: string; imagem: Midia };

export const FRENTES_PADRAO: Frente[] = [
  { id: "cardapio", titulo: "O cardápio", imagem: IMG.massaFresca },
  { id: "casa", titulo: "A casa", imagem: IMG.salaoNoite },
  { id: "experiencia", titulo: "A experiência", imagem: IMG.jantarVelas },
  { id: "pessoas", titulo: "As pessoas", imagem: IMG.bartender },
  { id: "processos", titulo: "Os processos", imagem: IMG.cozinhaAberta },
];

// ────────────────────────────────────────────────────────────────────────────────────────────
// Publicações — FONTE ÚNICA do feed, do calendário e das demonstrações de entregáveis
// ────────────────────────────────────────────────────────────────────────────────────────────

export type Formato = "reel" | "carrossel" | "foto";

export type Publicacao = {
  /** Dia (1 a `oferta.duracaoDias`) no calendário ilustrativo. */
  dia: number;
  formato: Formato;
  titulo: string;
  frente: FrenteId;
  /** Capa (1º item). Carrosséis têm 2+ imagens; Reels usam a capa + `video`. */
  imagens: Midia[];
  video?: Video;
};

export const ROTULO_FORMATO: Record<Formato, string> = { reel: "Reel", carrossel: "Carrossel", foto: "Fotografia" };

/** Distribuição ilustrativa: 6 Reels + 15 posts (8 fotos e 7 carrosséis) e 9 dias sem publicação. */
export const PUBLICACOES_PADRAO: Publicacao[] = [
  { dia: 1, formato: "carrossel", titulo: "A casa abre as portas", frente: "casa", imagens: [IMG.salaoPreparo, IMG.areaExterna] },
  { dia: 2, formato: "reel", titulo: "Do fogo ao prato", frente: "processos", imagens: [IMG.fogo], video: VID.cozinha },
  { dia: 4, formato: "foto", titulo: "O prato da estação", frente: "cardapio", imagens: [IMG.massaFresca] },
  { dia: 5, formato: "carrossel", titulo: "Bastidores do bar", frente: "processos", imagens: [IMG.xarope, IMG.bartender, IMG.drink] },
  { dia: 7, formato: "reel", titulo: "Uma noite na casa", frente: "casa", imagens: [IMG.salaoNoite], video: VID.casa },
  { dia: 8, formato: "foto", titulo: "A mesa está posta", frente: "experiencia", imagens: [IMG.mesaPosta] },
  { dia: 9, formato: "carrossel", titulo: "Ingredientes da semana", frente: "processos", imagens: [IMG.castanhas, IMG.ingrediente] },
  { dia: 11, formato: "foto", titulo: "Pratos para dividir", frente: "cardapio", imagens: [IMG.pratosMesa] },
  { dia: 12, formato: "reel", titulo: "O cardápio, de perto", frente: "cardapio", imagens: [IMG.pratoFundo], video: VID.cardapio },
  { dia: 14, formato: "foto", titulo: "Quem faz a casa", frente: "pessoas", imagens: [IMG.cozinhaAberta] },
  { dia: 15, formato: "carrossel", titulo: "Um jantar à luz de velas", frente: "experiencia", imagens: [IMG.jantarVelas, IMG.encontro] },
  { dia: 17, formato: "reel", titulo: "A assinatura do bar", frente: "cardapio", imagens: [IMG.drinkEspuma], video: VID.bar },
  { dia: 18, formato: "foto", titulo: "Atrás do balcão", frente: "pessoas", imagens: [IMG.bartender] },
  { dia: 19, formato: "carrossel", titulo: "Louças, texturas e cores", frente: "casa", imagens: [IMG.loucas, IMG.detalheMesa, IMG.azulejos] },
  { dia: 21, formato: "foto", titulo: "O gesto antes do prato", frente: "processos", imagens: [IMG.corte] },
  { dia: 22, formato: "reel", titulo: "A casa, nos detalhes", frente: "casa", imagens: [IMG.azulejos], video: VID.detalhes },
  { dia: 23, formato: "foto", titulo: "A prova antes do serviço", frente: "pessoas", imagens: [IMG.degustacao] },
  { dia: 25, formato: "carrossel", titulo: "Mesa para receber", frente: "experiencia", imagens: [IMG.encontro, IMG.jantarVelas] },
  { dia: 27, formato: "reel", titulo: "Hora do almoço", frente: "experiencia", imagens: [IMG.almocoMesa], video: VID.almoco },
  { dia: 28, formato: "foto", titulo: "O drink da noite", frente: "cardapio", imagens: [IMG.drink] },
  { dia: 30, formato: "carrossel", titulo: "Até o próximo mês", frente: "casa", imagens: [IMG.areaExterna, IMG.salaoPreparo] },
];

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Comparação de posicionamento (perfis ilustrativos, nunca o perfil real do prospect)
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Um quadradinho do feed comparativo: foto ou "arte improvisada" (texto sobre cor chapada). */
export type TileComparacao =
  | { tipo: "foto"; midia: Midia; formato?: Formato }
  | { tipo: "arte"; linhas: string[]; estilo: "promo" | "aviso" };

/** As duas grades andam em PARES (mesmo índice = mesmo assunto, apresentação diferente). */
export const COMPARACAO_PADRAO: { amador: TileComparacao[]; profissional: TileComparacao[] } = {
  amador: [
    { tipo: "foto", midia: AMADOR.massaFresca },
    { tipo: "arte", linhas: ["PROMOÇÃO!!", "2 por 1", "só hoje"], estilo: "promo" },
    { tipo: "foto", midia: AMADOR.salaoNoite },
    { tipo: "foto", midia: AMADOR.pratosMesa },
    { tipo: "foto", midia: AMADOR.bartender },
    { tipo: "arte", linhas: ["ABERTO", "HOJE!!!", "venha conferir"], estilo: "aviso" },
    { tipo: "foto", midia: AMADOR.jantarVelas },
    { tipo: "foto", midia: AMADOR.drinkEspuma },
    { tipo: "foto", midia: AMADOR.cozinhaAberta },
  ],
  profissional: [
    { tipo: "foto", midia: IMG.massaFresca },
    { tipo: "foto", midia: IMG.encontro, formato: "carrossel" },
    { tipo: "foto", midia: IMG.salaoNoite, formato: "reel" },
    { tipo: "foto", midia: IMG.pratosMesa },
    { tipo: "foto", midia: IMG.bartender },
    { tipo: "foto", midia: IMG.mesaPosta, formato: "reel" },
    { tipo: "foto", midia: IMG.jantarVelas, formato: "carrossel" },
    { tipo: "foto", midia: IMG.drinkEspuma, formato: "reel" },
    { tipo: "foto", midia: IMG.cozinhaAberta },
  ],
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// Portfólio — só trabalhos AUTORAIS da Procreating
// ────────────────────────────────────────────────────────────────────────────────────────────

export type Case = { titulo: string; cliente: string; segmento: string; video: Video };

const CASES_R2 = "https://pub-f87d83578f1b4ce08acc561c934e7077.r2.dev";
const r2 = (arquivo: string) => `${CASES_R2}/${encodeURIComponent(arquivo)}`;

export const CASES_AUTORAIS: Case[] = [
  {
    titulo: "Aftermovie",
    cliente: "Sophia XV",
    segmento: "Evento social",
    video: { src: r2("Aftermovie Sophia XV.mp4"), poster: "/images/restaurantes/case-sophia-xv.jpg", titulo: "Aftermovie — Sophia XV", origem: "autoral", formato: "horizontal" },
  },
  {
    titulo: "Aftermovie",
    cliente: "Futuro Previdência",
    segmento: "Evento corporativo",
    video: { src: r2("Futuro Previdência - After Movie.mp4"), poster: "/images/restaurantes/case-futuro-previdencia.jpg", titulo: "Aftermovie — Futuro Previdência", origem: "autoral", formato: "horizontal" },
  },
  {
    titulo: "Filme do evento",
    cliente: "Fernanda XV",
    segmento: "Evento social",
    video: { src: r2("Fernanda XV.mp4"), poster: "/images/restaurantes/case-fernanda-xv.jpg", titulo: "Fernanda XV", origem: "autoral", formato: "horizontal" },
  },
];
