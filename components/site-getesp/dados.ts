/**
 * FONTE ÚNICA DE DADOS do site da GETESP (`/site/getesp`).
 *
 * Regras de conteúdo (leia antes de preencher):
 *  · Nada aqui pode ser inventado. Campo desconhecido fica `null` (ou lista vazia) e a página se adapta:
 *    o bloco some, o link não é criado ou o texto não aparece.
 *  · Turmas (`TURMAS`) só entram com data COMPLETA e confirmada pela GETESP, em ISO com fuso
 *    (ex.: "2027-03-14T08:00:00-03:00"). Flyers com "14 de março" sem ano NÃO bastam.
 *  · `status: "planned"` nunca vira "confirmed" sozinho; "open" só com inscrições abertas de fato.
 *  · Fotos e vídeos só reais e autorizados (alunos e instrutores com autorização de imagem).
 *    Nenhuma imagem gerada por IA ou de banco no lugar de um registro da GETESP.
 *  · Docentes só com nome, foto e credenciais confirmadas.
 *
 * Fontes já usadas: briefings V3 e V4 do site (cursos, categorias e textos).
 * Números institucionais (ano de fundação, quantidade de cursos ou de alunos) só entram com comprovação
 * em material oficial da GETESP. A proposta comercial da Procreating não conta como comprovação.
 */

// ───────────────────────────── Tipos ─────────────────────────────

/** Foto ou vídeo real, já em `public/` (ex.: "/images/site-getesp/aula-aph.jpg"). */
export type Midia = {
  tipo: "imagem" | "video";
  src: string;
  alt: string;
  /** Vídeo: imagem exibida antes do play (obrigatória para vídeo). */
  poster?: string;
  legenda?: string;
  /** Proporção para a galeria editorial. */
  formato?: "retrato" | "paisagem" | "quadrado";
};

export type CategoriaId = "urgencia-emergencia" | "procedimentos-pratica-clinica";

export type Categoria = { id: CategoriaId; nome: string; resumo: string };

/** Definição permanente de um curso (não é uma turma). */
export type Curso = {
  id: string;
  titulo: string;
  /** Nome curto, para marcadores e menus. */
  curto: string;
  categoria: CategoriaId;
  resumo: string;
  imagem: Midia | null;
  /** Página própria do curso, quando existir (ainda não existe nenhuma nesta etapa). */
  paginaUrl: string | null;
};

/**
 * confirmed: data e informações aprovadas · open: inscrições abertas (confirmado)
 * planned: previsto, sem data definida · closed: encerrada (nunca aparece como próxima)
 */
export type StatusTurma = "confirmed" | "open" | "planned" | "closed";

/** Uma edição (turma) de um curso. */
export type Turma = {
  id: string;
  courseId: string;
  /** Opcional: título específico da turma; por padrão, o título do curso. */
  title: string | null;
  category: CategoriaId;
  description: string | null;
  /** ISO completo com fuso, ex.: "2027-03-14T08:00:00-03:00". `null` se ainda não definido. */
  startDate: string | null;
  endDate: string | null;
  city: string | null;
  /** UF, ex.: "RS". */
  state: string | null;
  image: Midia | null;
  status: StatusTurma;
  /** Link real de inscrição. Sem ele, o botão "Inscrever-se" não existe. */
  registrationUrl: string | null;
  /** Link real de informações (ex.: WhatsApp com mensagem). Sem ele, usa o contato institucional. */
  contactUrl: string | null;
  featured: boolean;
  /** ISO da última conferência dos dados com a GETESP. */
  updatedAt: string;
};

export type Docente = {
  id: string;
  nome: string;
  foto: Midia;
  /** Somente formação validada. */
  formacao: string | null;
  area: string | null;
  credenciais: string[];
};

export type Etapa = { id: string; n: string; nome: string; texto: string; midia: Midia | null };

// ───────────────────────────── Instituição ─────────────────────────────

export const INSTITUICAO = {
  sigla: "GETESP",
  nome: "Grupo de Ensino e Treinamento em Saúde e Prevenção",
  /**
   * Logotipo / brasão oficial (SVG ou PNG em `public/images/site-getesp/`). `null` até receber o arquivo:
   * a página usa a sigla em texto. Nunca redesenhar, recortar ou distorcer a marca.
   */
  brasao: null as { src: string; alt: string; largura: number; altura: number } | null,
  contatos: {
    /** Só dígitos com DDI e DDD. (51) 99336-5261: número público da GETESP, confirmado para o site em 2026-12-19. */
    whatsapp: "5551993365261" as string | null,
    telefone: null as string | null,
    email: null as string | null,
    /** Endereço completo, como deve aparecer no site. */
    endereco: null as string | null,
    cidade: null as string | null,
  },
  /** Redes oficiais confirmadas: { nome: "Instagram", url: "https://instagram.com/..." }. */
  redes: [] as { nome: string; url: string }[],
};

/**
 * PENDÊNCIAS INSTITUCIONAIS — nada disto aparece no site até confirmação do Marcelo:
 *  · Início da trajetória: o site antigo dizia 2008; uma apresentação pública fala em cursos desde 2010.
 *  · Números do planejamento: ~15 instrutores, 16 simuladores de RCP, turma de 42 alunos em Erechim.
 * Confirmados, entram em `INDICADORES` e o bloco "A GETESP" ganha a composição de números.
 */
export const INDICADORES: { valor: string; rotulo: string }[] = [];

// ───────────────────────────── Cursos ─────────────────────────────

export const CATEGORIAS: Categoria[] = [
  { id: "urgencia-emergencia", nome: "Urgência e Emergência", resumo: "Atendimento inicial e suporte à vida." },
  { id: "procedimentos-pratica-clinica", nome: "Procedimentos e Prática Clínica", resumo: "Técnica para a rotina assistencial." },
];

export const CURSOS: Curso[] = [
  {
    id: "aph-sbv",
    titulo: "APH e Suporte Básico de Vida",
    curto: "APH + SBV",
    categoria: "urgencia-emergencia",
    resumo: "Treinamento em atendimento pré-hospitalar e suporte básico de vida.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "emergencias-clinicas",
    titulo: "Emergências Clínicas",
    curto: "Emergências Clínicas",
    categoria: "urgencia-emergencia",
    resumo: "Capacitação em atendimento a emergências clínicas.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "urgencia-neonatal-pediatrica",
    titulo: "Urgência Neonatal e Pediátrica",
    curto: "Neonatal e Pediátrica",
    categoria: "urgencia-emergencia",
    resumo: "Capacitação em urgências neonatais e pediátricas.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "puncao-coleta",
    titulo: "Punção e Coleta de Sangue",
    curto: "Punção e Coleta",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Capacitação em técnicas de punção venosa e coleta de sangue.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "sala-de-vacinas",
    titulo: "Sala de Vacinas",
    curto: "Sala de Vacinas",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Capacitação em rotinas e procedimentos da sala de vacinas.",
    imagem: null,
    paginaUrl: null,
  },
];

// ───────────────────────────── Turmas ─────────────────────────────

/**
 * Nenhuma turma tem data completa confirmada até agora: os flyers recebidos trazem dia e mês sem ano.
 * Exemplo de preenchimento (não descomentar sem confirmação):
 *
 * {
 *   id: "puncao-coleta-2027-03", courseId: "puncao-coleta", title: null, category: "procedimentos-pratica-clinica",
 *   description: null, startDate: "2027-03-14T08:00:00-03:00", endDate: "2027-03-14T17:00:00-03:00",
 *   city: "Porto Alegre", state: "RS", image: null, status: "confirmed", registrationUrl: null,
 *   contactUrl: null, featured: false, updatedAt: "2027-01-10T10:00:00-03:00",
 * },
 */
export const TURMAS: Turma[] = [];

// ───────────────────────────── Metodologia, mídias, docentes ─────────────────────────────

export const ETAPAS: Etapa[] = [
  { id: "teoria", n: "01", nome: "Teoria", texto: "Conhecimentos e fundamentos de cada curso.", midia: null },
  { id: "treinamento", n: "02", nome: "Treinamento", texto: "Demonstrações, exercícios e prática supervisionada, conforme a capacitação.", midia: null },
  { id: "simulacao", n: "03", nome: "Simulação", texto: "Aplicação dos conteúdos em atividades práticas e cenários simulados, quando previstos.", midia: null },
];

export const MIDIAS = {
  /** Depoimentos reais e autorizados (de preferência de alunos com mais de uma capacitação). */
  depoimentos: [] as { nome: string; texto: string; cursos: string[]; foto: Midia | null }[],
  /** Vídeo ou foto do hero (treinamento real). Com vídeo, sem som e com poster. */
  hero: null as Midia | null,
  /** Foto do bloco "A GETESP" (escola, sala de aula, equipe). */
  escola: null as Midia | null,
  instituicoes: null as Midia | null,
  /** Galeria "A GETESP na prática" (aulas, instrutores, equipamentos). Vazia: o bloco não aparece. */
  galeria: [] as Midia[],
};

/** Vazio: o bloco "Corpo docente e direção" não aparece (junto com `DIRECAO`). */
export const DOCENTES: Docente[] = [];

/**
 * Direção / gestão (ex.: Marcelo Gomes). Só com cargo, trajetória e foto confirmados; use o vídeo
 * institucional da trajetória quando existir. Nada de dados biográficos inventados.
 */
export const DIRECAO: (Docente & { cargo: string; trajetoria: string | null; video: Midia | null })[] = [];

// ───────────────────────────── Certificação ─────────────────────────────

/** Condições de certificação de UM curso. Só com documentação da GETESP; nunca generalizar entre cursos. */
export type Certificado = {
  tipo: string;
  emissor: string;
  cargaHoraria: string | null;
  criterios: string | null;
  avaliacao: string | null;
};

export const CERTIFICACAO = {
  /**
   * Reprodução REAL e autorizada de um certificado GETESP, com dados pessoais ocultados (imagem em
   * `public/images/site-getesp/`). `null`: o bloco mostra só o texto. Nunca um certificado fictício.
   */
  documento: null as Midia | null,
  /** Por curso (id do curso → condições). Vazio: nada é afirmado sobre carga horária ou critérios. */
  porCurso: {} as Record<string, Certificado>,
};

// ───────────────────────────── Endereços ─────────────────────────────

export const ROTA = "/site/getesp";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

/** O Google só indexa quando existir ao menos um canal oficial de contato. */
export const pronto = (c = INSTITUICAO.contatos) => Boolean(c.whatsapp || c.telefone || c.email);
