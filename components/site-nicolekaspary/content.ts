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
export type Foto = { id: string; src: string; alt: string; largura: number; altura: number; foco?: string };

const IMG = "/images/nicolekaspary/site";

/**
 * Portfólio — somente fotografias reais do trabalho da Nicole, com autorização de uso.
 * A primeira abre a seção em tela cheia; as seguintes entram na sequência assimétrica.
 */
export const PORTFOLIO: Foto[] = [
  {
    id: "noiva-perfume",
    src: `${IMG}/noiva.jpg`,
    alt: "Noiva de véu e vestido tomara que caia, em preto e branco, olhando para a luz.",
    largura: 1824,
    altura: 2736,
    foco: "50% 40%",
  },
  {
    id: "noiva-batom",
    src: `${IMG}/fotonoiva.jpg`,
    alt: "Batom sendo finalizado em uma noiva de véu, em preto e branco.",
    largura: 1824,
    altura: 2736,
    foco: "50% 38%",
  },
];

/** Retrato da Nicole (seção "Nicole Kaspary."). */
export const RETRATO: Foto = {
  id: "nicole",
  src: `${IMG}/fotodeperfil.jpg`,
  alt: "Retrato de Nicole Kaspary.",
  largura: 1333,
  altura: 2000,
  foco: "50% 30%",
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
  h1: ["Seu grande dia", "merece sua", "melhor versão."],
  sub: "Maquiagem para noivas que sonham alto.",
};

export const PORTFOLIO_COPY = {
  h2: "Selected Brides.",
  complemento: "Diferentes mulheres. Nenhuma beleza igual.",
};

export const ARTISTA = {
  h2: "Nicole Kaspary.",
  texto: "Técnica, sensibilidade e precisão para revelar a tua beleza em sua máxima expressão.",
};

/** Categorias preliminares — não são pacotes oficiais. Sem preços no site. */
export const SERVICOS = {
  h2: ["A tua beleza.", "Sob medida."],
  itens: [
    { titulo: "Maquiagem para noivas", texto: "Uma produção pensada para a tua identidade e para a importância do momento." },
    { titulo: "Planejamento de beleza", texto: "Referências, estilo e detalhes do casamento alinhados antes do grande dia." },
    { titulo: "Atendimento personalizado", texto: "Formatos apresentados individualmente, conforme cada casamento." },
  ],
  etapas: [
    { titulo: "Primeiro encontro", texto: "Conheço a tua história e o que desejas para o dia." },
    { titulo: "Planejamento", texto: "Alinhamos referências, estilo e os detalhes do casamento." },
    { titulo: "Definição da beleza", texto: "Consolidamos cada escolha com segurança." },
    { titulo: "Grande dia", texto: "Tudo o que planejamos ganha forma." },
  ],
};

/**
 * DEPOIMENTOS REAIS — só com autorização da noiva. Lista vazia = a seção não aparece.
 * Nunca preencher com textos fictícios.
 */
export type Depoimento = { nome: string; texto: string };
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

export const SEO = {
  titulo: "Nicole Kaspary | Maquiagem para Noivas",
  descricao: "Maquiagem e planejamento de beleza personalizados para noivas. Conheça o trabalho de Nicole Kaspary e agende uma reunião.",
  ogTitulo: "Seu grande dia merece sua melhor versão.",
  ogDescricao: "Nicole Kaspary — Maquiadora de Noivas.",
};
