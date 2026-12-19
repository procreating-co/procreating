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
 * Fontes já usadas: proposta aprovada `/proposta/marcelogomes` (trajetória desde 2008, mais de 20 cursos,
 * estrutura de equipamentos e simuladores) e o briefing V3 do site (cursos e categorias).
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
  /** Logo oficial (arquivo em `public/`). `null` até receber o arquivo: a página usa a marca tipográfica. */
  logo: null as { src: string; alt: string; largura: number; altura: number } | null,
  /** Fatos documentados na proposta aprovada. Não acrescentar números sem fonte. */
  fatos: [
    { valor: "2008", rotulo: "Início da trajetória" },
    { valor: "+20", rotulo: "Cursos no portfólio" },
  ],
  estrutura: "Estrutura de equipamentos e simuladores para as atividades práticas.",
  contatos: {
    /** Só dígitos com DDI e DDD, ex.: "5551999999999". */
    whatsapp: null as string | null,
    telefone: null as string | null,
    email: null as string | null,
    /** Endereço completo, como deve aparecer no site. */
    endereco: null as string | null,
    cidade: null as string | null,
  },
  /** Redes oficiais confirmadas: { nome: "Instagram", url: "https://instagram.com/..." }. */
  redes: [] as { nome: string; url: string }[],
};

// ───────────────────────────── Cursos ─────────────────────────────

export const CATEGORIAS: Categoria[] = [
  { id: "urgencia-emergencia", nome: "Urgência e Emergência", resumo: "Atendimento inicial, suporte básico de vida e situações clínicas que exigem resposta rápida." },
  { id: "procedimentos-pratica-clinica", nome: "Procedimentos e Prática Clínica", resumo: "Procedimentos da rotina assistencial, com foco na técnica e na segurança da prática." },
];

export const CURSOS: Curso[] = [
  {
    id: "aph-sbv",
    titulo: "APH e Suporte Básico de Vida",
    curto: "APH + SBV",
    categoria: "urgencia-emergencia",
    resumo: "Atendimento pré-hospitalar e suporte básico de vida.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "emergencias-clinicas",
    titulo: "Emergências Clínicas",
    curto: "Emergências Clínicas",
    categoria: "urgencia-emergencia",
    resumo: "Reconhecimento e condução inicial de emergências clínicas.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "urgencia-neonatal-pediatrica",
    titulo: "Urgência Neonatal e Pediátrica",
    curto: "Neonatal e Pediátrica",
    categoria: "urgencia-emergencia",
    resumo: "Urgências no atendimento a recém-nascidos e crianças.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "puncao-coleta",
    titulo: "Punção e Coleta de Sangue",
    curto: "Punção e Coleta",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Punção venosa e coleta de sangue.",
    imagem: null,
    paginaUrl: null,
  },
  {
    id: "sala-de-vacinas",
    titulo: "Sala de Vacinas",
    curto: "Sala de Vacinas",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Rotinas e organização da sala de vacinas.",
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
  { id: "conhecer", n: "01", nome: "Conhecer", texto: "Fundamentos e conhecimentos que orientam o aprendizado.", midia: null },
  { id: "praticar", n: "02", nome: "Praticar", texto: "Exercícios, demonstrações e atividades práticas conforme a proposta de cada treinamento.", midia: null },
  { id: "desenvolver", n: "03", nome: "Desenvolver", texto: "Aperfeiçoamento de conhecimentos e habilidades relacionados à atuação profissional.", midia: null },
];

export const MIDIAS = {
  /** Vídeo ou foto do hero (treinamento real). Com vídeo, sem som e com poster. */
  hero: null as Midia | null,
  escola: null as Midia | null,
  instituicoes: null as Midia | null,
  /** Galeria "Na prática". Vazia: o bloco não aparece. */
  galeria: [] as Midia[],
};

/** Vazio: o bloco "Quem ensina" não aparece. */
export const DOCENTES: Docente[] = [];

// ───────────────────────────── Endereços ─────────────────────────────

export const ROTA = "/site/getesp";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

/** O Google só indexa quando existir ao menos um canal oficial de contato. */
export const pronto = (c = INSTITUICAO.contatos) => Boolean(c.whatsapp || c.telefone || c.email);
