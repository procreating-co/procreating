/**
 * CONTEÚDO E CONFIGURAÇÃO ÚNICOS do site oficial de Nicole Kaspary (noivas).
 * Rota: /clientes/nicolekaspary/lp1
 *
 * Tudo que a cliente pode querer trocar (textos, fotografias, vídeo do hero, contatos, Calendly,
 * serviços, depoimentos, FAQ) mora AQUI. Os componentes só leem este arquivo.
 * Guia completo de edição: docs/nicolekaspary/GUIA.md
 *
 * REGRA: nada inventado. Campos sem informação real ficam `null` (ou listas vazias) e a interface
 * mostra um estado de espera elegante em vez de dados fictícios.
 */

/* ───────────────────────────── Identidade ───────────────────────────── */

export const MARCA = {
  nome: "Nicole Kaspary",
  descritor: "Maquiadora de Noivas",
  assinatura: "Beauty. Presence. Identity.",
  rota: "/clientes/nicolekaspary/lp1",
  /**
   * Domínio público onde a rota está servida. Defina NEXT_PUBLIC_NICOLE_SITE_URL (ex.: o domínio
   * próprio da Nicole); sem ela, usa o domínio de produção que o Vercel injeta no build.
   */
  siteUrl: (
    process.env.NEXT_PUBLIC_NICOLE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  /**
   * Fase de aprovação: mantém a rota fora dos buscadores (noindex) e mostra os espaços de
   * conteúdo pendente (fotos, depoimentos) como molduras reservadas.
   * Na publicação definitiva: `false` (ver docs/nicolekaspary/GUIA.md → "Publicação definitiva").
   */
  emAprovacao: true,
} as const;

/* ───────────────────────────── Contatos ───────────────────────────── */

/**
 * Contatos REAIS e validados. `null` = ainda não informado → o link não é renderizado.
 * WhatsApp: só dígitos com DDI, ex. "5551999999999".
 */
export const CONTATO = {
  instagram: null as string | null, // ex.: "https://www.instagram.com/usuario/"
  whatsapp: null as string | null,
  /** Mensagem pré-preenchida do WhatsApp (sem dados pessoais). */
  whatsappMensagem: "Olá, Nicole! Vim pelo teu site e gostaria de conversar sobre a maquiagem do meu casamento.",
  email: null as string | null,
} as const;

/* ───────────────────────────── Agendamento (Calendly) ───────────────────────────── */

/**
 * URL pública do evento no Calendly (ex.: https://calendly.com/usuario/reuniao-noivas).
 * Defina em NEXT_PUBLIC_NICOLE_CALENDLY_URL (Vercel → Settings → Environment Variables).
 * Sem ela, o agendamento mostra o estado "agenda em preparação" — nunca horários simulados.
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

/* ───────────────────────────── Fotografias ───────────────────────────── */

/**
 * Uma fotografia do acervo. `src: null` = espaço reservado (moldura de espera).
 * Coloque os arquivos em /public/images/nicolekaspary/site/ (ou URL de bucket R2 liberado em
 * next.config.mjs) e preencha `src`, `largura`, `altura` e `alt`.
 * `foco` = object-position (ex.: "50% 30%" para priorizar o rosto).
 */
export type Foto = {
  id: string;
  src: string | null;
  alt: string;
  largura: number;
  altura: number;
  foco?: string;
  /** Rótulo editorial curto exibido na legenda (sem nomes de noivas sem autorização). */
  legenda: string;
};

const reservada = (id: string, legenda: string, largura: number, altura: number, alt = ""): Foto => ({
  id,
  src: null,
  alt,
  largura,
  altura,
  legenda,
});

/** Portfólio "Selected Brides" — a ordem define a composição do grid editorial. */
export const PORTFOLIO: Foto[] = [
  reservada("p01", "Retrato", 1200, 1600),
  reservada("p02", "Pele", 1600, 1200),
  reservada("p03", "Detalhe", 1200, 1500),
  reservada("p04", "Campanha", 1800, 1000),
  reservada("p05", "Olhar", 1200, 1200),
  reservada("p06", "Retrato", 1200, 1800),
  reservada("p07", "Close-up", 1200, 1500),
];

export const FOTOS = {
  /** Retrato profissional da Nicole (THE ARTIST) — vertical, grande formato. */
  retrato: reservada("artista", "Nicole Kaspary — Retrato", 1200, 1500),
  /** Fotografia ampla da seção THE EXPERIENCE. */
  experiencia: reservada("experiencia", "Bastidores — Produção", 2000, 1000),
  /** Uma imagem por etapa do BEAUTY PLANNING (mesma ordem de PLANEJAMENTO). */
  planejamento: [
    reservada("etapa-1", "O primeiro encontro", 1200, 1500),
    reservada("etapa-2", "A construção", 1200, 1500),
    reservada("etapa-3", "A definição", 1200, 1500),
    reservada("etapa-4", "O grande dia", 1200, 1500),
  ],
  /** Uma imagem por categoria de SERVIÇOS (mesma ordem). */
  servicos: [
    reservada("servico-1", "Maquiagem para noivas", 1200, 1500),
    reservada("servico-2", "Planejamento de beleza", 1200, 1500),
    reservada("servico-3", "Experiências personalizadas", 1200, 1500),
  ],
};

/* ───────────────────────────── Hero video ───────────────────────────── */

/**
 * ÚNICO vídeo do site (fundo do hero, sem áudio). `null` = hero tipográfico com luz ambiente.
 * Especificação do asset definitivo em docs/nicolekaspary/GUIA.md → "Inserir o hero video definitivo".
 * Nunca usar vídeos de outras clientes.
 */
export const HERO_VIDEO: {
  horizontal: { mp4: string; poster: string } | null;
  vertical: { mp4: string; poster: string } | null;
} = {
  horizontal: null, // ex.: { mp4: "/videos/nicolekaspary/site/hero-1920.mp4", poster: "/images/nicolekaspary/site/hero-1920.jpg" }
  vertical: null, //   ex.: { mp4: "/videos/nicolekaspary/site/hero-1080x1920.mp4", poster: "/images/nicolekaspary/site/hero-1080x1920.jpg" }
};

/* ───────────────────────────── Navegação ───────────────────────────── */

export const NAV = [
  { id: "portfolio", rotulo: "Portfólio" },
  { id: "nicole", rotulo: "Sobre Nicole" },
  { id: "experiencia", rotulo: "Experiência" },
  { id: "servicos", rotulo: "Serviços" },
  { id: "planejamento", rotulo: "Planejamento" },
  { id: "agendamento", rotulo: "Agendamento" },
] as const;

export const CTA_PRINCIPAL = "Agendar minha reunião";

/* ───────────────────────────── Copy oficial ───────────────────────────── */

export const HERO = {
  h1: ["A expressão", "máxima da", "tua beleza."],
  sub: ["Maquiagem e planejamento de beleza para noivas.", "Uma experiência construída em torno de ti."],
  ctaSecundario: "Explorar portfólio",
};

export const FILOSOFIA = {
  rotulo: "01 — A Filosofia",
  h2: ["Não se trata de transformar.", "Trata-se de revelar."],
  paragrafos: [
    "A beleza mais marcante é aquela que carrega identidade.",
    "Meu trabalho é potencializar a tua, respeitando teus traços, teu estilo e a forma como desejas ser vista.",
    "Uma beleza pensada para ti. Para o teu casamento. Para o momento e para todas as imagens que permanecerão depois dele.",
  ],
};

export const PORTFOLIO_COPY = {
  rotulo: "02 — Portfólio",
  h2: "Selected Brides.",
  complemento: "Diferentes mulheres. Nenhuma beleza igual.",
  paragrafos: [
    "Uma seleção de mulheres reais, suas histórias e diferentes expressões de beleza.",
    "Cada produção nasce de uma identidade própria. Nenhuma fórmula pronta. Nenhuma reprodução.",
    "Apenas uma beleza que pertence a quem a carrega.",
  ],
  cta: "Explorar portfólio",
};

export const ARTISTA = {
  rotulo: "03 — The Artist",
  h2: "Nicole Kaspary.",
  complemento: "Técnica, sensibilidade e intenção em cada escolha.",
  paragrafos: [
    "Acredito na beleza como uma forma de expressão individual.",
    "Minha maneira de trabalhar nasce da combinação entre técnica, repertório estético e um olhar atento para aquilo que torna cada mulher única.",
    "Entender tuas expectativas, interpretar tuas referências e traduzir tudo isso em uma produção coerente com a tua identidade faz parte do meu processo.",
    "Mais do que o resultado final, meu compromisso é com toda a experiência que te conduz até ele.",
  ],
  assinatura: { nome: "Nicole Kaspary", funcao: "Maquiadora de Noivas" },
  /**
   * Dados biográficos verificados (formação, cidade de atuação, anos de experiência...).
   * Vazio até a Nicole validar — NÃO inventar. Ex.: { rotulo: "Atuação", valor: "Porto Alegre e região" }
   */
  bio: [] as { rotulo: string; valor: string }[],
};

export const EXPERIENCIA = {
  rotulo: "04 — The Experience",
  h2: "O extraordinário não acontece por acaso.",
  paragrafos: [
    "Uma beleza verdadeiramente personalizada exige mais do que excelência na execução.",
    "Exige planejamento, escuta, conhecimento e atenção a cada escolha que antecede o grande dia.",
    "Do primeiro encontro à produção final, quero que tu vivas uma experiência conduzida com segurança, tranquilidade e a certeza de que cada detalhe foi pensado para ti.",
  ],
  pilares: [
    { titulo: "Individualidade.", texto: "Uma produção que respeita teus traços, tua personalidade e tuas referências." },
    { titulo: "Precisão.", texto: "Conhecimento técnico e escolhas estéticas que valorizam cada detalhe da tua beleza." },
    { titulo: "Intencionalidade.", texto: "Um planejamento que considera o casamento como um todo, não apenas a maquiagem." },
  ],
};

/**
 * CATEGORIAS PRELIMINARES — não são os pacotes oficiais. Substitua pelos formatos reais quando a
 * Nicole validar (mesma estrutura; `detalhes` aceita itens confirmados). Sem preços no site.
 */
export const SERVICOS = {
  rotulo: "05 — Bridal Services",
  h2: "A tua beleza. Sob medida.",
  paragrafos: [
    "Cada casamento possui sua própria dinâmica. Cada noiva, suas próprias expectativas.",
    "Por isso, os formatos de atendimento consideram as particularidades da tua celebração, desde o planejamento até a produção no grande dia.",
    "Conhece as possibilidades e vamos encontrar a experiência que faz sentido para ti.",
  ],
  itens: [
    { titulo: "Maquiagem para noivas.", texto: "Uma produção pensada para valorizar tua identidade e acompanhar a importância do momento.", detalhes: [] as string[] },
    { titulo: "Planejamento de beleza.", texto: "O alinhamento entre tuas referências, teu estilo e as particularidades do casamento.", detalhes: [] as string[] },
    { titulo: "Experiências personalizadas.", texto: "Possibilidades de atendimento apresentadas individualmente, conforme as necessidades de cada casamento.", detalhes: [] as string[] },
  ],
  cta: "Conhecer os formatos de atendimento",
  microcopy: "Os serviços, formatos de contratação e respectivos investimentos são apresentados durante nossa reunião personalizada.",
};

export const PLANEJAMENTO = {
  rotulo: "06 — Beauty Planning",
  h2: "Antes do grande dia.",
  paragrafos: [
    "A tua experiência começa muito antes do casamento.",
    "Existe um processo por trás de cada escolha, pensado para que, quando o grande dia chegar, tu possas simplesmente vivê-lo.",
  ],
  etapas: [
    { titulo: "O primeiro encontro.", texto: "Conheço tua história, tuas expectativas e os detalhes do teu casamento. É o momento de entender o que desejas e apresentar as possibilidades." },
    { titulo: "A construção.", texto: "Alinhamos referências, estilo e os elementos que irão orientar o planejamento da tua produção." },
    { titulo: "A definição.", texto: "Consolidamos as escolhas de beleza e os detalhes necessários para conduzir a preparação com segurança." },
    { titulo: "O grande dia.", texto: "É o momento em que tudo aquilo que planejamos ganha forma. Com atenção, cuidado e intenção." },
  ],
};

/**
 * DEPOIMENTOS REAIS — somente com autorização da noiva (texto e fotografia).
 * Lista vazia = nenhum relato publicado. Nunca preencher com textos fictícios.
 */
export type Depoimento = { nome: string; texto: string; foto: Foto | null; casamento?: string };
export const DEPOIMENTOS_COPY = {
  rotulo: "07 — Real Stories",
  h2: "Por quem viveu.",
  paragrafos: [
    "Mais do que imagens, experiências.",
    "Histórias de mulheres que confiaram a mim sua beleza em um dos momentos mais importantes de suas vidas.",
  ],
};
export const DEPOIMENTOS: Depoimento[] = [];

export const FAQ = {
  rotulo: "08 — Information",
  h2: "Antes de começarmos.",
  /** Condições comerciais a validar com a Nicole antes da publicação definitiva. */
  itens: [
    {
      p: "Como funciona o primeiro atendimento?",
      r: "Nosso primeiro encontro é uma conversa para conhecer teu casamento, entender tuas expectativas e apresentar os formatos de atendimento disponíveis.",
    },
    {
      p: "Como posso conhecer os serviços e valores?",
      r: "Durante nossa reunião, apresento as possibilidades de contratação e os respectivos investimentos, considerando as particularidades do teu casamento.",
    },
    {
      p: "Como verifico a disponibilidade para meu casamento?",
      r: "Ao agendar nossa reunião, informa a data prevista do casamento. Assim, podemos conversar sobre a disponibilidade e as possibilidades de atendimento.",
    },
    {
      p: "Como funciona o planejamento da maquiagem?",
      r: "O planejamento considera tuas referências, teu estilo e os detalhes do casamento, para construirmos uma produção coerente com tua identidade.",
    },
    {
      p: "Como agendo uma reunião?",
      r: "Seleciona um dos horários disponíveis em nosso calendário e preenche as informações solicitadas. Após a confirmação, receberás os detalhes da reunião por e-mail.",
    },
    {
      p: "Agendar uma reunião garante a reserva da data do casamento?",
      r: "Não. A reunião é o primeiro contato. A reserva da data depende da disponibilidade e da formalização da contratação.",
    },
  ],
};

export const AGENDAMENTO = {
  rotulo: "09 — Private Appointment",
  h2: ["Tudo começa", "com uma", "conversa."],
  paragrafos: [
    "Quero conhecer teu casamento, entender tuas expectativas e apresentar as possibilidades para construirmos tua experiência de beleza.",
    "Reserva um momento para conversarmos sobre o que desejas para esse dia.",
  ],
  microcopy: ["Atendimento personalizado. Reunião online.", "Escolhe o melhor horário para ti."],
  /** Estado honesto enquanto o Calendly não está configurado. */
  indisponivel: {
    titulo: "A agenda online está sendo preparada.",
    texto: "Em breve, os horários disponíveis para a nossa reunião estarão aqui.",
  },
};

export const SEO = {
  titulo: "Nicole Kaspary | Maquiagem para Noivas",
  descricao:
    "Maquiagem e planejamento de beleza personalizados para noivas. Conheça o trabalho de Nicole Kaspary e agende uma reunião.",
  ogTitulo: "A expressão máxima da tua beleza.",
  ogDescricao: "Nicole Kaspary — Maquiadora de Noivas.",
};
