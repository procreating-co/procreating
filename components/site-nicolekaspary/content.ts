/**
 * CONTEÚDO E CONFIGURAÇÃO do site de Nicole Kaspary (noivas) — rota /clientes/nicolekaspary/lp1.
 * Textos, fotografias, vídeo, contatos e Calendly moram AQUI; os componentes só leem este arquivo.
 * Guia de edição: docs/nicolekaspary/GUIA.md
 *
 * REGRA: nada inventado. Sem informação real → `null` / lista vazia → o bloco não aparece.
 */

/* ───────────── Identidade ───────────── */

export const MARCA = {
  nome: "Nicole Kaspary",
  descritor: "Maquiadora de Noivas",
  rota: "/clientes/nicolekaspary/lp1",
  /** Domínio público (NEXT_PUBLIC_NICOLE_SITE_URL); sem ela, o domínio de produção do Vercel. */
  siteUrl: (
    process.env.NEXT_PUBLIC_NICOLE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  /** Fase de aprovação: noindex. Na publicação definitiva: `false`. */
  emAprovacao: true,
} as const;

/* ───────────── Contatos (só links validados; null = não aparece) ───────────── */

export const CONTATO = {
  instagram: null as string | null, // ex.: "https://www.instagram.com/usuario/"
  whatsapp: null as string | null, // só dígitos com DDI, ex.: "5551999999999"
  whatsappMensagem: "Olá, Nicole! Vim pelo teu site e gostaria de conversar sobre a maquiagem do meu casamento.",
  email: null as string | null,
} as const;

/* ───────────── Agendamento (Calendly) ───────────── */

/**
 * URL pública do evento no Calendly — NEXT_PUBLIC_NICOLE_CALENDLY_URL.
 * Sem ela, o agendamento mostra "agenda em preparação" (nunca horários simulados).
 */
export const CALENDLY_URL: string | null = sanitizeCalendly(process.env.NEXT_PUBLIC_NICOLE_CALENDLY_URL);

function sanitizeCalendly(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || !/(^|\.)calendly\.com$/.test(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/* ───────────── Fotografias ───────────── */

/** Arquivos em /public/images/nicolekaspary/site/. `foco` = object-position. */
/** `pb` = exibir em preto e branco (identidade monocromática) — usado no retrato colorido. */
export type Foto = { id: string; src: string; alt: string; largura: number; altura: number; foco?: string; pb?: boolean };

const IMG = "/images/nicolekaspary/site";

/**
 * Portfólio — somente fotografias reais do trabalho da Nicole, com autorização de uso.
 * É a ordem da visualização ampliada (setas / toque / teclado).
 */
const NOIVA: Foto = {
  id: "noiva-perfume",
  src: `${IMG}/noiva.jpg`,
  alt: "Noiva de véu e vestido tomara que caia, em preto e branco, olhando para a luz.",
  largura: 1824,
  altura: 2736,
  foco: "50% 40%",
};
const NOIVA_BATOM: Foto = {
  id: "noiva-batom",
  src: `${IMG}/fotonoiva.jpg`,
  alt: "Batom sendo finalizado em uma noiva de véu, em preto e branco.",
  largura: 1824,
  altura: 2736,
  foco: "50% 38%",
};
/** Recortes editoriais das MESMAS fotografias (não são trabalhos novos). */
const NOIVA_PANO: Foto = {
  id: "noiva-perfume-pano",
  src: `${IMG}/noiva-pano.jpg`,
  alt: "Detalhe do rosto da noiva de véu, em preto e branco.",
  largura: 1824,
  altura: 776,
  foco: "70% 50%",
};
const NOIVA_CLOSE: Foto = {
  id: "noiva-batom-close",
  src: `${IMG}/noiva-batom-close.jpg`,
  alt: "Close do batom sendo aplicado na noiva, em preto e branco.",
  largura: 791,
  altura: 988,
  foco: "50% 40%",
};

export const PORTFOLIO: Foto[] = [NOIVA, NOIVA_BATOM];

/**
 * Composição editorial do portfólio, depois da fotografia de abertura (PORTFOLIO[0]).
 * `abre` = índice em PORTFOLIO que a visualização ampliada mostra.
 * `pos`: "close" (detalhe ao lado do texto) · "alta" (vertical com espaço negativo) ·
 *        "pano" (panorâmica que sangra para fora do grid) · "media" (vertical deslocada).
 */
export type Posicao = "close" | "alta" | "pano" | "media";
export const PORTFOLIO_SEQUENCIA: { foto: Foto; abre: number; pos: Posicao }[] = [
  { foto: NOIVA_CLOSE, abre: 1, pos: "close" },
  { foto: NOIVA_BATOM, abre: 1, pos: "alta" },
  { foto: NOIVA_PANO, abre: 0, pos: "pano" },
];

/** Retrato da Nicole (seção "Nicole Kaspary."). */
export const RETRATO: Foto = {
  id: "nicole",
  src: `${IMG}/fotodeperfil.jpg`,
  alt: "Retrato de Nicole Kaspary.",
  largura: 1333,
  altura: 2000,
  foco: "50% 30%",
  pb: true,
};

/* ───────────── Vídeo do hero (único vídeo do site, sem áudio) ───────────── */

/**
 * Filme P&B do hero. Edição a partir de clipes de casamento da biblioteca Mixkit
 * (Stock Video Free License: uso comercial e edição permitidos, sem atribuição obrigatória;
 * ids 40586, 51230, 5226, 5183, 5184). Substituível por filme próprio da Nicole — ver GUIA.md.
 */
export const HERO_VIDEO = {
  horizontal: { mp4: "/videos/nicolekaspary/site/hero-16x9.mp4", poster: `${IMG}/hero-poster-16x9.webp` },
  vertical: { mp4: "/videos/nicolekaspary/site/hero-9x16.mp4", poster: `${IMG}/hero-poster-9x16.webp` },
};

/* ───────────── Texto ───────────── */

export const CTA_PRINCIPAL = "Agendar minha reunião";

export const HERO = {
  /** H1 aprovada — exatamente "A expressão máxima da tua beleza." (quebras = composição). */
  h1: ["A expressão", "máxima da", "tua beleza."],
  sub: "Maquiagem e planejamento de beleza para noivas.",
};

export const PORTFOLIO_COPY = {
  h2: ["Selected", "Brides."],
  complemento: "Diferentes mulheres. Nenhuma beleza igual.",
};

export const ARTISTA = {
  h2: "Nicole Kaspary.",
  texto: "Técnica, sensibilidade e precisão para revelar a tua beleza em sua máxima expressão.",
};

/** Categorias de atendimento — não são pacotes oficiais. Sem preços no site. */
export const SERVICOS = {
  h2: ["A tua beleza.", "Sob medida."],
  itens: [
    {
      titulo: "Maquiagem para noivas",
      texto: "Uma produção que valoriza teus traços e tua identidade.",
      foto: { ...NOIVA_BATOM, foco: "40% 30%" },
    },
    {
      titulo: "Planejamento de beleza",
      texto: "Cada escolha alinhada ao teu estilo e ao teu casamento.",
      foto: { ...NOIVA, foco: "55% 32%" },
    },
    {
      titulo: "Atendimento personalizado",
      texto: "Uma experiência construída a partir das tuas necessidades.",
      foto: { ...RETRATO, foco: "50% 24%" },
    },
  ],
};

/** Antes do grande dia — quatro etapas (a numeração 01–04 é funcional: indica o progresso). */
export const PLANEJAMENTO = {
  h2: ["Antes do", "grande dia."],
  etapas: [
    { titulo: "O primeiro encontro.", texto: "Conheço tua história, tuas expectativas e teu casamento.", foto: { ...RETRATO, foco: "50% 26%" } },
    { titulo: "O planejamento.", texto: "Alinhamos referências, estilo e os detalhes da tua produção.", foto: { ...NOIVA_PANO, foco: "64% 50%" } },
    { titulo: "A definição.", texto: "Construímos a beleza que melhor traduz tua identidade.", foto: NOIVA_CLOSE },
    { titulo: "O grande dia.", texto: "Tudo o que planejamos ganha forma.", foto: { ...NOIVA, foco: "50% 46%" } },
  ],
};

/**
 * DEPOIMENTOS REAIS — só com autorização da noiva (texto, nome e foto). Lista vazia = a seção não aparece.
 * Nunca preencher com textos fictícios.
 */
export type Depoimento = { nome: string; texto: string; foto?: Foto };
export const DEPOIMENTOS_COPY = { h2: "Por quem viveu." };
export const DEPOIMENTOS: Depoimento[] = [];

export const AGENDAMENTO = {
  h2: ["Vamos falar sobre", "o teu casamento?"],
  texto: "Conhece os formatos de atendimento em uma reunião personalizada.",
  indisponivel: {
    titulo: "A agenda online está sendo preparada.",
    texto: "Em breve, os horários disponíveis para a nossa reunião estarão aqui.",
  },
};

/** Condições comerciais a validar com a Nicole antes da publicação definitiva. */
export const FAQ = [
  {
    p: "Como conheço os serviços e valores?",
    r: "Na reunião, apresento os formatos de atendimento e os investimentos, considerando as particularidades do teu casamento.",
  },
  {
    p: "Como verifico a disponibilidade da minha data?",
    r: "Ao agendar, informa a data prevista do casamento. Conversamos sobre a disponibilidade na reunião.",
  },
  {
    p: "A reunião garante a reserva da data?",
    r: "Não. A reserva depende da disponibilidade e da formalização da contratação.",
  },
];

/** Crédito de desenvolvimento no rodapé (pedido no briefing da V3). */
export const CREDITO = "Developed by Procreating Co.";

export const SEO = {
  titulo: "Nicole Kaspary | Maquiagem para Noivas",
  descricao: "Maquiagem e planejamento de beleza personalizados para noivas. Conheça o trabalho de Nicole Kaspary e agende uma reunião.",
  ogTitulo: "A expressão máxima da tua beleza.",
  ogDescricao: "Nicole Kaspary — Maquiadora de Noivas.",
};
