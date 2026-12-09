import {
  COMPARACAO_PADRAO,
  FRENTES_PADRAO,
  IMG,
  PUBLICACOES_PADRAO,
  ROTA_BASE,
  VID,
  type Frente,
  type Midia,
  type Publicacao,
  type TileComparacao,
  type Video,
} from "./data";

/**
 * CONFIGURAÇÃO de uma proposta para restaurante. A página base (`/proposta/restaurantes`) usa
 * `PROPOSTA_BASE`; cada versão personalizada (`/proposta/restaurantes/<slug>`) é criada com
 * `criarProposta({ slug, nome, ... })` e registrada em `propostas.ts` — só o que muda precisa
 * ser informado, o resto vem dos padrões.
 *
 * Textos com `{{nome_restaurante}}` são preenchidos com `nomeEmFrase`.
 */

export const NOME_TOKEN = "{{nome_restaurante}}";

export type Oferta = {
  duracaoDias: number;
  captacoes: number;
  reels: number;
  /** Acervo fotográfico entregue. Os posts e carrosséis são compostos A PARTIR dele. */
  fotografias: number;
  /** Posts e carrosséis — não somam fotos ao acervo. */
  postsCarrosseis: number;
  calendarios: number;
};

export type PropostaRestaurante = {
  /** `null` = página base. */
  slug: string | null;
  /** Nome exibido como protagonista (capa, assinaturas). */
  nome: string;
  /** Nome dentro de frases ("O que queremos fazer para …"). Padrão: `nome`. */
  nomeEmFrase: string;
  ano: number;
  logo: Midia | null;
  abertura: { video: Video; poster: string; /** corta o loop antes de assinaturas de marca */ fimLoop?: number };
  /** Acervo de fotografias usado na galeria, moodboard e exemplos. */
  fotos: Midia[];
  documentario: { referencia: Video; frames: Midia[] };
  comparacao: { amador: TileComparacao[]; profissional: TileComparacao[] };
  feed: { usuario: string; bio: string; publicacoes: Publicacao[] };
  frentes: Frente[];
  oferta: Oferta;
  investimento: Investimento;
  whatsapp: { digits: string; documentario: string };
  /** Link de agendamento do CTA final ("Agendar minha primeira produção."). */
  agendamento: string;
  meta: { titulo: string; descricao: string; indexavel: boolean };
};

export type PropostaEntrada = { slug: string | null; nome: string } & Partial<Omit<PropostaRestaurante, "slug" | "nome">>;

/** WhatsApp comercial oficial (mesmo número de `/pros` e `content/pros/oficinas.ts`). */
export const WHATSAPP_PROCREATING = "5551982205917";

/**
 * Investimento do Projeto (pagamento único). `referencias` = quanto custaria contratar cada
 * entrega SEPARADAMENTE (empilhamento de valor). Valores conservadores, dentro de faixas
 * públicas de mercado de freelancers no Brasil (FreelaSemCrise, Cronoshare, mLabs):
 * Reel com roteiro+captação+edição R$ 800–2.000; sessão de fotografia gastronômica
 * R$ 600–2.490; pacote de 16 peças de design R$ 1.200–2.500; social media pleno com
 * planejamento R$ 1.000–2.500.
 */
export type Investimento = {
  valor: number;
  referencias: { qtd: string; item: string; inclui: string[]; valor: number }[];
  /** Parcelamento no cartão (com acréscimo): valor de cada parcela por número de parcelas. */
  parcelas: { n: number; valor: number }[];
};

export const INVESTIMENTO_PADRAO: Investimento = {
  valor: 3500,
  referencias: [
    { qtd: "06", item: "Reels autorais", inclui: ["Roteiro", "Direção", "Captação", "Edição", "Cor", "Trilha"], valor: 5400 },
    { qtd: "25", item: "Fotografias profissionais", inclui: ["Direção de arte", "Captação", "Tratamento"], valor: 1500 },
    { qtd: "15", item: "Posts e carrosséis", inclui: ["Design", "Textos", "Formatos para o feed"], valor: 1800 },
    { qtd: "01", item: "Calendário editorial", inclui: ["Estratégia", "Frentes criativas", "21 publicações planejadas"], valor: 1200 },
  ],
  parcelas: [
    { n: 2, valor: 1857.55 },
    { n: 3, valor: 1242.32 },
    { n: 4, valor: 950.98 },
    { n: 5, valor: 761.61 },
    { n: 6, valor: 635.37 },
    { n: 7, valor: 552.43 },
    { n: 8, valor: 484.39 },
    { n: 9, valor: 433.88 },
    { n: 10, valor: 393.48 },
    { n: 11, valor: 362.68 },
    { n: 12, valor: 332.88 },
  ],
};

export const AGENDAMENTO_PROCREATING = "https://calendly.com/procreatingco/reuniao-de-alinhamento";

export const OFERTA_PADRAO: Oferta = {
  duracaoDias: 30,
  captacoes: 1,
  reels: 6,
  fotografias: 25,
  postsCarrosseis: 15,
  calendarios: 1,
};

export const preencher = (texto: string, nome: string) => texto.split(NOME_TOKEN).join(nome);

/** "Buffet Vetro" → "buffetvetro" (usuário ilustrativo do feed simulado). */
export const usuarioDe = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export function criarProposta(e: PropostaEntrada): PropostaRestaurante {
  const nomeEmFrase = e.nomeEmFrase ?? e.nome;
  const whatsapp = {
    digits: e.whatsapp?.digits ?? WHATSAPP_PROCREATING,
    documentario: preencher(
      e.whatsapp?.documentario ??
        `Olá! Recebi a proposta criativa para ${NOME_TOKEN} e gostaria de conversar sobre a produção do vídeo documental gratuito.`,
      nomeEmFrase,
    ),
  };
  return {
    slug: e.slug,
    nome: e.nome,
    nomeEmFrase,
    ano: e.ano ?? 2027,
    logo: e.logo ?? null,
    abertura: e.abertura ?? { video: VID.casa, poster: IMG.heroPoster.src, fimLoop: 74 },
    fotos:
      e.fotos ??
      [IMG.massaFresca, IMG.bartender, IMG.salaoNoite, IMG.mesaPosta, IMG.pratosMesa, IMG.drinkEspuma, IMG.loucas, IMG.cozinhaAberta, IMG.jantarVelas, IMG.castanhas],
    documentario: e.documentario ?? { referencia: VID.cozinha, frames: [IMG.entrevista, IMG.cozinhaAberta, IMG.mesaPosta] },
    comparacao: e.comparacao ?? COMPARACAO_PADRAO,
    feed: e.feed ?? {
      usuario: usuarioDe(e.nome),
      bio: "Gastronomia, atmosfera e pessoas.",
      publicacoes: PUBLICACOES_PADRAO,
    },
    frentes: e.frentes ?? FRENTES_PADRAO,
    oferta: e.oferta ?? OFERTA_PADRAO,
    investimento: e.investimento ?? INVESTIMENTO_PADRAO,
    whatsapp,
    agendamento: e.agendamento ?? AGENDAMENTO_PROCREATING,
    meta: e.meta ?? {
      titulo: `Projeto Criativo ${e.ano ?? 2027} · ${e.nome} | Procreating Co.`,
      descricao: `Uma nova perspectiva para ${nomeEmFrase}. Projeto criativo da Procreating Co.`,
      // Versões personalizadas são material enviado a um cliente: não indexáveis.
      indexavel: e.slug === null,
    },
  };
}

/** Página base / modelo principal de prospecção. */
export const PROPOSTA_BASE = criarProposta({
  slug: null,
  nome: "Seu Restaurante",
  nomeEmFrase: "o seu restaurante",
  feed: { usuario: "seurestaurante", bio: "Gastronomia, atmosfera e pessoas.", publicacoes: PUBLICACOES_PADRAO },
  whatsapp: {
    digits: WHATSAPP_PROCREATING,
    documentario:
      "Olá! Recebi a proposta criativa da Procreating para restaurantes e gostaria de conversar sobre a produção do vídeo documental gratuito.",
  },
  meta: {
    titulo: "Projeto Criativo 2027 para Restaurantes | Procreating Co.",
    descricao:
      "Produção audiovisual, fotografia e planejamento de conteúdo para restaurantes. O primeiro vídeo documental é por nossa conta.",
    indexavel: true,
  },
});

// ────────────────────────────────────────────────────────────────────────────────────────────
// Derivados
// ────────────────────────────────────────────────────────────────────────────────────────────

export const rotaDe = (p: PropostaRestaurante) => (p.slug ? `${ROTA_BASE}/${p.slug}` : ROTA_BASE);

export const whatsappHref = (digits: string, mensagem: string) =>
  `https://wa.me/${digits}?text=${encodeURIComponent(mensagem)}`;

/** 6 Reels + 15 posts e carrosséis = 21 publicações planejadas. */
export const totalPublicacoes = (o: Oferta) => o.reels + o.postsCarrosseis;

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Soma do que custaria contratar cada entrega separadamente. */
export const valorReferencia = (i: Investimento) => i.referencias.reduce((t, r) => t + r.valor, 0);

export const feedPublicacoes = (p: PropostaRestaurante, qtd = 12) =>
  [...p.feed.publicacoes].sort((a, b) => b.dia - a.dia).slice(0, qtd);
