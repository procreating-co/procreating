/**
 * `/proposta/restaurantes` — CONFIGURAÇÃO CENTRAL da proposta comercial para gastronomia.
 *
 * Tudo o que é comercial ou editorial mora aqui: quantidades da oferta, frentes criativas, a
 * simulação de feed/calendário (uma única lista de publicações alimenta os dois modos), o
 * portfólio, os contatos e o investimento (oculto enquanto `null`).
 *
 * PROCEDÊNCIA DAS MÍDIAS — cada mídia declara `origem`, e a página rotula sozinha:
 *  - "autoral":      trabalho real da Procreating (sem rótulo de ressalva);
 *  - "referencia":   referência criativa de terceiros (rotulada "Referência");
 *  - "ilustrativo":  imagem ilustrativa (rotulada "Imagem ilustrativa").
 * Hoje NÃO há material gastronômico autoral no projeto: as imagens `ilustrativo-*` são quadros
 * recortados (sem legendas/logos) do repertório de referências do Nikō (`public/videos/nikoba`),
 * que são vídeos de terceiros. Ao receber material próprio (ex.: Grupo Leiteria), troque `src`/
 * `video` e mude `origem` para "autoral" — os rótulos de ressalva somem automaticamente.
 */

export type Origem = "autoral" | "referencia" | "ilustrativo";

export type Midia = {
  /** Imagem estática (capa/foto). Caminho em `public/` ou URL liberada em next.config. */
  src: string;
  alt: string;
  origem: Origem;
};

export type Video = {
  src: string;
  /** Pôster exibido antes do play (evita baixar o vídeo para mostrar a capa). */
  poster: string;
  titulo: string;
  origem: Origem;
  /** Proporção do vídeo — define o enquadramento no modal. */
  formato: "vertical" | "horizontal";
};

export const ROTULO_ORIGEM: Record<Origem, string | null> = {
  autoral: null,
  referencia: "Referência criativa · não é trabalho da Procreating",
  ilustrativo: "Imagem ilustrativa",
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// Contato, URLs e investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

export const SITE_URL = "https://procreating.vercel.app";
export const ROTA = "/proposta/restaurantes";

export const CONTATO = {
  /** WhatsApp comercial oficial (mesmo número de `/pros` e `content/pros/oficinas.ts`). */
  whatsappDigits: "5551982205917",
  whatsappMensagem:
    "Olá! Conheci a proposta da Procreating para restaurantes e gostaria de conversar sobre a produção de conteúdo para o meu negócio.",
  portfolioUrl: "https://www.procreatingco.com/",
};

export const whatsappHref = () =>
  `https://wa.me/${CONTATO.whatsappDigits}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}`;

/**
 * Investimento — OCULTO enquanto `null`. Só preencha com valor aprovado comercialmente.
 * Ex.: `{ valor: "R$ 0.000", condicao: "por mês de conteúdo" }`.
 */
export const INVESTIMENTO: { valor: string; condicao: string } | null = null;

// ────────────────────────────────────────────────────────────────────────────────────────────
// Oferta — configuração comercial inicial
// ────────────────────────────────────────────────────────────────────────────────────────────

export const OFERTA = {
  duracaoDias: 30,
  captacoes: 1,
  reels: 6,
  /** Acervo fotográfico entregue. As publicações fotográficas são compostas A PARTIR dele. */
  fotografias: 25,
  /** Publicações fotográficas (fotos únicas + carrosséis) — não somam fotos ao acervo. */
  publicacoesFotograficas: 15,
  calendarios: 1,
};

/** 6 Reels + 15 publicações fotográficas = 21 publicações planejadas. */
export const totalPublicacoes = () => OFERTA.reels + OFERTA.publicacoesFotograficas;

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const ENTREGAVEIS = [
  {
    n: OFERTA.reels,
    titulo: "Reels",
    desc: "Vídeos verticais produzidos para apresentar a gastronomia, a atmosfera e os diferenciais do restaurante com uma linguagem audiovisual própria.",
    exemplo: "reels" as const,
  },
  {
    n: OFERTA.fotografias,
    titulo: "Fotografias profissionais",
    desc: "Um acervo de imagens que valoriza os pratos, os drinks, o espaço, as pessoas e os detalhes da experiência.",
    exemplo: "fotos" as const,
  },
  {
    n: OFERTA.publicacoesFotograficas,
    titulo: "Publicações fotográficas e carrosséis",
    desc: "Seleções e composições desenvolvidas a partir do acervo fotográfico, planejadas para construir uma comunicação visual consistente.",
    exemplo: "carrosseis" as const,
  },
  {
    n: OFERTA.calendarios,
    titulo: "Calendário editorial",
    desc: `Organização estratégica dos conteúdos produzidos, distribuídos ao longo dos próximos ${OFERTA.duracaoDias} dias.`,
    exemplo: "calendario" as const,
  },
];

export const ESCOPO_COMPLEMENTAR =
  "Planejamento criativo, pré-produção, direção audiovisual, captação, fotografia, edição e tratamento de imagem.";

// ────────────────────────────────────────────────────────────────────────────────────────────
// Biblioteca de mídias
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
  fogo: ilus("fogo", "Frigideira sobre a chama do fogão"),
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

/** Vídeos do repertório de referências (terceiros) — hospedados em `public/videos/nikoba`. */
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

/** Vídeo da primeira dobra (mudo, em loop). `fimLoop` corta antes da assinatura de marca do vídeo. */
export const HERO = {
  video: VID.casa,
  poster: "/images/restaurantes/ilustrativo-hero-poster.jpg",
  fimLoop: 74,
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Posicionamento
// ────────────────────────────────────────────────────────────────────────────────────────────

export const POSICIONAMENTO_IMAGENS = { principal: IMG.mesaPosta, secundaria: IMG.salaoNoite, terciaria: IMG.massaFresca };

/** 02 · Produção — imagens de processo (ilustrativas até existirem bastidores reais). */
export const PROCESSO_IMAGENS = [IMG.cozinhaAberta, IMG.corte];

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Frentes criativas
// ────────────────────────────────────────────────────────────────────────────────────────────

export type FrenteId = "cardapio" | "casa" | "experiencia" | "pessoas" | "processos";

export const FRENTES: { id: FrenteId; n: string; titulo: string; desc: string; imagem: Midia; video: Video }[] = [
  {
    id: "cardapio",
    n: "01",
    titulo: "O cardápio",
    desc: "Pratos, ingredientes, drinks, texturas e tudo aquilo que desperta o desejo de experimentar.",
    imagem: IMG.massaFresca,
    video: VID.cardapio,
  },
  {
    id: "casa",
    n: "02",
    titulo: "A casa",
    desc: "Arquitetura, decoração, iluminação, detalhes e a atmosfera que define o espaço.",
    imagem: IMG.salaoNoite,
    video: VID.detalhes,
  },
  {
    id: "experiencia",
    n: "03",
    titulo: "A experiência",
    desc: "Encontros, celebrações, momentos à mesa e a sensação de estar no restaurante.",
    imagem: IMG.jantarVelas,
    video: VID.almoco,
  },
  {
    id: "pessoas",
    n: "04",
    titulo: "As pessoas",
    desc: "Quem está por trás da experiência: chefs, bartenders, atendimento, fundadores e equipe.",
    imagem: IMG.bartender,
    video: VID.bar,
  },
  {
    id: "processos",
    n: "05",
    titulo: "Os processos",
    desc: "Preparos, técnicas, ingredientes, bastidores e o cuidado envolvido em cada entrega.",
    imagem: IMG.cozinhaAberta,
    video: VID.cozinha,
  },
];

export const tituloFrente = (id: FrenteId) => FRENTES.find((f) => f.id === id)?.titulo ?? "";

// ────────────────────────────────────────────────────────────────────────────────────────────
// 05 · Simulação de presença digital — FONTE ÚNICA do feed e do calendário
// ────────────────────────────────────────────────────────────────────────────────────────────

export type Formato = "reel" | "carrossel" | "foto";

export type Publicacao = {
  /** Dia (1 a `OFERTA.duracaoDias`) no calendário ilustrativo. */
  dia: number;
  formato: Formato;
  titulo: string;
  frente: FrenteId;
  /** Capa (1º item). Carrosséis têm 2+ imagens; Reels usam a capa + `video`. */
  imagens: Midia[];
  video?: Video;
};

export const ROTULO_FORMATO: Record<Formato, string> = {
  reel: "Reel",
  carrossel: "Carrossel",
  foto: "Fotografia",
};

/**
 * Distribuição ilustrativa (não é um calendário contratado): 6 Reels + 15 publicações
 * fotográficas (8 fotos e 7 carrosséis) e 9 dias sem publicação de feed.
 */
export const PUBLICACOES: Publicacao[] = [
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

/** Quantos conteúdos aparecem na grade do feed (os mais recentes primeiro, como no Instagram). */
export const FEED_QTD = 12;

export const feedPublicacoes = () => [...PUBLICACOES].sort((a, b) => b.dia - a.dia).slice(0, FEED_QTD);

export const PERFIL_SIMULADO = {
  nome: "Seu Restaurante",
  usuario: "seurestaurante",
  bio: "Gastronomia, atmosfera e pessoas. Um mês planejado.",
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// 06 · Portfólio
// ────────────────────────────────────────────────────────────────────────────────────────────

export type Case = {
  titulo: string;
  cliente: string;
  segmento: string;
  video: Video;
};

const CASES_R2 = "https://pub-f87d83578f1b4ce08acc561c934e7077.r2.dev";
const r2 = (arquivo: string) => `${CASES_R2}/${encodeURIComponent(arquivo)}`;

/**
 * Cases GASTRONÔMICOS autorais (Grupo Leiteria, Leiteria Churrascada, Buteco do Leite, Nikō Bā…).
 * VAZIO até o material ser incluído no projeto — nada aqui pode ser inventado. Quando houver,
 * a seção passa a exibi-los primeiro e muda o subtítulo automaticamente.
 */
export const CASES_GASTRONOMIA: Case[] = [];

/** Trabalhos autorais reais da Procreating em outros segmentos (mesmo acervo das propostas Urban/Formatura). */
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

// ────────────────────────────────────────────────────────────────────────────────────────────
// 07 · Processo
// ────────────────────────────────────────────────────────────────────────────────────────────

export const ETAPAS = [
  { n: "01", titulo: "Entendimento", desc: "Conhecemos o restaurante, sua identidade, seu público, seus diferenciais e os objetivos da comunicação." },
  { n: "02", titulo: "Planejamento", desc: "Definimos as frentes criativas, os materiais necessários e organizamos a produção." },
  { n: "03", titulo: "Produção", desc: "Realizamos uma captação audiovisual e fotográfica planejada para explorar o máximo potencial da casa." },
  { n: "04", titulo: "Entrega", desc: `Editamos, tratamos e organizamos os conteúdos dentro de um calendário editorial para os próximos ${OFERTA.duracaoDias} dias.` },
];
