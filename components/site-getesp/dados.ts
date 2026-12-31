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

export type CategoriaId = "urgencia-emergencia" | "procedimentos-pratica-clinica" | "primeiros-socorros";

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
  /**
   * `false`: cadastrado, mas fora do site até a GETESP confirmar a oferta (o motivo fica em `pendencia`).
   * O accordion, o filtro, os dados estruturados e as turmas só usam cursos publicados.
   */
  publicado: boolean;
  pendencia?: string;
  /**
   * Conteúdo da página individual (`/site/getesp/cursos/[id]`). A página só é publicada quando TODOS os
   * campos obrigatórios estiverem documentados pela GETESP (ver `paginaPronta`). Nada é preenchido por
   * suposição: conteúdo programático, carga horária, requisitos e professores vêm do material oficial.
   */
  detalhes?: DetalhesCurso;
  /** Prioridade comercial (diagnóstico 4.2): APH + SBV e Punção e Coleta Venosa. */
  destaque?: boolean;
  /**
   * V12 · "O gesto": o verbo do procedimento que o curso ensina (auditoria de 2026-12-31, p. 15).
   * É nome de identidade, não descrição técnica: a representação animada é abstrata até o Marcelo
   * validar um registro real do gesto (`gesto`).
   */
  verbo: string;
  /** Frase de abertura da página do curso. Sem promessa de conteúdo, carga horária ou resultado. */
  chamada: string;
  /** Vídeo curto (≈4 s, sem som) ou foto do gesto REAL, validado pelo Marcelo. `null`: forma abstrata. */
  gesto: Midia | null;
};

export type DetalhesCurso = {
  apresentacao: string | null;
  publico: string | null;
  competencias: string[];
  conteudo: string[];
  metodologia: string | null;
  cargaHoraria: string | null;
  requisitos: string | null;
  /** O que o aluno recebe ao concluir (ex.: "2 certificados e carteirinha de socorrista"). */
  certificacao: string | null;
  /** Ex.: "Presencial, com aulas teóricas e práticas." */
  formato: string | null;
  /** Só com aprovação da GETESP. `null`: o site diz que o valor é informado no atendimento. */
  investimento: { valor: string; parcelamento: string | null } | null;
  /** Ids de `EQUIPE` (só integrantes publicados aparecem). */
  professores: string[];
  midias: Midia[];
  perguntas: { pergunta: string; resposta: string }[];
  /** Depoimentos autorizados de alunos DESTE curso. */
  depoimentos: { nome: string; texto: string }[];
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
  /**
   * Dias de aula quando NÃO são consecutivos ("AAAA-MM-DD"), ex.: 22 e 24. Sem isto, vale o intervalo
   * de `startDate` a `endDate`.
   */
  dias?: string[];
  /** Dúvida a confirmar com a GETESP. Turmas `planned` com pendência nunca aparecem como data definitiva. */
  pendencia?: string;
  /** ISO da última conferência dos dados com a GETESP. */
  updatedAt: string;
  /** Endereço do local da turma, como deve aparecer no site. `null`: não informado. */
  local: string | null;
  /** Horário das aulas (ex.: "8h às 18h"). `null`: não informado (o calendário gera evento de dia inteiro). */
  horario: string | null;
  /** Vagas totais informadas pela GETESP. `null`: o site nunca fala em vagas. */
  vagas: number | null;
  /** Ids de `EQUIPE` que dão a turma (só integrantes publicados aparecem). */
  instrutores: string[];
  /** Fotos autorizadas DESTA turma, depois de realizada (mural e página da turma). */
  registros: Midia[];
};

/**
 * Integrante da equipe (direção ou instrutor). Só aparece no site com `validado: true` (apresentação
 * conferida pelo Marcelo) E foto real autorizada. Formação, área e resumo: somente o que estiver legível
 * e verificável nos materiais oficiais da GETESP. Nada de currículo gerado, títulos ou anos inventados.
 */
export type Integrante = {
  id: string;
  nome: string;
  grupo: "direcao" | "instrutores";
  /** Cargo como aparece no material oficial (ex.: "Diretor GETESP"). */
  cargo: string | null;
  /** Identificação curta para o painel compacto (ex.: "Direção", "Instrutora"). */
  identificacao: string | null;
  formacao: string[];
  area: string | null;
  resumo: string | null;
  foto: Midia | null;
  validado: boolean;
  /** O que falta conferir antes de publicar. */
  pendencia: string | null;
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
  /** Instagram confirmado no banner real da GETESP e no próprio perfil (2026-12-30). */
  redes: [{ nome: "Instagram", url: "https://www.instagram.com/getesp_cursos_treinamentos/" }] as { nome: string; url: string }[],
};

/**
 * PENDÊNCIAS INSTITUCIONAIS — nada disto aparece no site até confirmação do Marcelo:
 *  · Início da trajetória: o diagnóstico de 2026-12-30 cita "a história da empresa desde 2008" (1.2) e
 *    "desde 2010" (2.3); o site antigo dizia 2008. Nenhum ano aparece até o Marcelo definir qual vale.
 *  · Números do planejamento: ~15 instrutores, 16 simuladores de RCP, turma de 42 alunos em Erechim.
 * Confirmados, entram em `INDICADORES` e o bloco "A GETESP" ganha a composição de números.
 */
/**
 * Página individual publicável: apresentação, público, metodologia e certificação documentados.
 * Conteúdo programático, carga horária, requisitos, professores e investimento são opcionais: sem eles,
 * o bloco correspondente não aparece (nunca um texto de preenchimento).
 */
export const paginaPronta = (c: Pick<Curso, "publicado" | "detalhes">) => c.publicado;
/*
 * V12: todo curso publicado tem página (auditoria 2026-12-31: "quatro dos seis cursos não têm página").
 * A página mostra só o que está documentado; carga horária, programa, valor etc. aparecem quando
 * forem preenchidos em `detalhes`.
 */

export const INDICADORES: { valor: string; rotulo: string }[] = [];

// ───────────────────────────── Cursos ─────────────────────────────

export const CATEGORIAS: Categoria[] = [
  { id: "urgencia-emergencia", nome: "Urgência e Emergência", resumo: "Atendimento inicial e suporte à vida." },
  { id: "procedimentos-pratica-clinica", nome: "Procedimentos e Prática Clínica", resumo: "Técnica para a rotina assistencial." },
  { id: "primeiros-socorros", nome: "Primeiros Socorros e Saúde Infantil", resumo: "Atendimento inicial a bebês e crianças." },
];

/**
 * Fontes das páginas de curso: diagnóstico estratégico (2026-12-30).
 *  · Público (3.1): estudantes de enfermagem, técnicos de enfermagem, enfermeiros e demais profissionais.
 *  · Metodologia (2.3): teoria associada à prática intensiva, simulações realísticas, materiais e equipamentos;
 *    professores qualificados com experiência assistencial.
 *  · Certificação (4.3): APH + SBV → 2 certificados e carteirinha de socorrista; Punção e Coleta → 1 certificado.
 * Conteúdo programático, carga horária, requisitos, professores e valores NÃO foram informados.
 */
const PUBLICO_SAUDE = "Estudantes de enfermagem, técnicos de enfermagem, enfermeiros e demais profissionais da saúde.";
const METODO_GETESP =
  "O conteúdo teórico é associado à prática, com simulações realísticas, materiais e equipamentos que aproximam o aluno do cotidiano profissional. As aulas são orientadas por professores com experiência assistencial.";
const detalhes = (d: Partial<DetalhesCurso>): DetalhesCurso => ({
  apresentacao: null,
  publico: PUBLICO_SAUDE,
  competencias: [],
  conteudo: [],
  metodologia: METODO_GETESP,
  cargaHoraria: null,
  requisitos: null,
  certificacao: null,
  formato: "Presencial, com aulas teóricas e práticas.",
  investimento: null,
  professores: [],
  midias: [],
  perguntas: [],
  depoimentos: [],
  ...d,
});

export const CURSOS: Curso[] = [
  {
    id: "aph-sbv",
    titulo: "APH e Suporte Básico de Vida",
    curto: "APH + SBV",
    categoria: "urgencia-emergencia",
    resumo:
      "Desenvolva a conduta no atendimento pré-hospitalar e no suporte básico de vida, com atividades práticas orientadas por profissionais com experiência assistencial.",
    imagem: null,
    paginaUrl: null,
    verbo: "Comprimir",
    chamada: "Os primeiros minutos dependem de quem está perto.",
    gesto: null,
    publicado: true,
    destaque: true,
    detalhes: detalhes({
      apresentacao:
        "Atendimento pré-hospitalar e suporte básico de vida, treinados em cenas simuladas e com prática orientada.",
      certificacao: "2 certificados e a carteirinha de socorrista.",
    }),
  },
  {
    id: "emergencias-clinicas",
    titulo: "Emergências Clínicas",
    curto: "Emergências Clínicas",
    categoria: "urgencia-emergencia",
    resumo: "Prepare-se para o atendimento inicial em emergências clínicas, com conteúdo técnico e atividades práticas orientadas.",
    imagem: null,
    paginaUrl: null,
    verbo: "Avaliar",
    chamada: "Primeiro avaliar. Depois agir.",
    gesto: null,
    publicado: true,
    // Página estruturada; só é publicada quando a certificação deste curso for informada pela GETESP.
    detalhes: detalhes({
      apresentacao:
        "Capacitação para o atendimento inicial em emergências clínicas, com conteúdo técnico e atividades práticas orientadas.",
    }),
  },
  {
    id: "urgencia-neonatal-pediatrica",
    titulo: "Urgência e Emergência Neonatal e Pediátrica",
    curto: "Neonatal e Pediátrica",
    categoria: "urgencia-emergencia",
    resumo: "Atendimento a urgências e emergências em recém-nascidos e crianças, com conteúdo técnico e atividades práticas orientadas.",
    imagem: null,
    paginaUrl: null,
    verbo: "Adaptar",
    chamada: "Bebês e crianças pedem outra escala.",
    gesto: null,
    publicado: true,
    detalhes: detalhes({ apresentacao: "Atendimento a urgências e emergências em recém-nascidos e crianças, com conteúdo técnico e atividades práticas orientadas." }),
  },
  {
    id: "puncao-coleta",
    // Nome oficial conforme o diagnóstico (4.1 e 4.2). Forma curta: "Punção e Coleta".
    titulo: "Punção e Coleta Venosa",
    curto: "Punção e Coleta",
    categoria: "procedimentos-pratica-clinica",
    resumo:
      "Desenvolva suas habilidades em punção venosa e coleta de sangue por meio de atividades práticas orientadas por profissionais experientes.",
    imagem: null,
    paginaUrl: null,
    verbo: "Puncionar",
    chamada: "Acerte a veia com segurança.",
    gesto: null,
    publicado: true,
    destaque: true,
    detalhes: detalhes({
      apresentacao:
        "Punção venosa e coleta de sangue, com prática orientada por profissionais com experiência assistencial.",
      certificacao: "1 certificado.",
    }),
  },
  {
    id: "sala-de-vacinas",
    titulo: "Sala de Vacinas",
    curto: "Sala de Vacinas",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Rotinas e procedimentos da sala de vacinas, com abordagem técnica e orientação de profissionais experientes.",
    imagem: null,
    paginaUrl: null,
    verbo: "Conferir",
    chamada: "Cada dose começa na conferência.",
    gesto: null,
    publicado: true,
    detalhes: detalhes({ apresentacao: "Rotinas e procedimentos da sala de vacinas, com abordagem técnica e orientação de profissionais experientes." }),
  },
  {
    id: "primeiros-socorros-pediatricos",
    titulo: "Primeiros Socorros Pediátricos",
    curto: "Socorros Pediátricos",
    categoria: "primeiros-socorros",
    resumo: "Atendimento inicial a emergências com bebês e crianças, com treinamento prático orientado.",
    imagem: null,
    paginaUrl: null,
    verbo: "Socorrer",
    chamada: "Primeiros socorros na escala de uma criança.",
    gesto: null,
    publicado: true,
    // PENDENTE: público. O FAQ antigo restringia à área da saúde; confirmar se pais, cuidadores e escolas podem participar.
    detalhes: detalhes({ apresentacao: "Atendimento inicial a emergências com bebês e crianças, com treinamento prático orientado.", publico: null }),
  },
  {
    id: "calculo-medicamentos",
    titulo: "Cálculo e Administração de Medicamentos",
    curto: "Cálculo de Medicamentos",
    categoria: "procedimentos-pratica-clinica",
    resumo: "Capacitação em cálculos, preparo e administração de medicamentos, conforme o conteúdo programático da formação.",
    imagem: null,
    paginaUrl: null,
    verbo: "Calcular",
    chamada: "Cálculo e administração de medicamentos.",
    gesto: null,
    publicado: false,
    pendencia: "Aparece em divulgação conjunta com Punção e Coleta: confirmar se é ofertado individualmente.",
  },
];

/** Cursos que aparecem no site. */
export const CURSOS_PUBLICADOS = CURSOS.filter((c) => c.publicado);

// ───────────────────────────── Turmas ─────────────────────────────

/**
 * AGENDA 2027 — informada pelo Marcelo no diagnóstico estratégico (pergunta 6.2, exportado em 2026-12-30).
 *
 * Como manter: acrescente, altere ou encerre turmas SÓ aqui; a agenda, o catálogo, o WhatsApp e os dados
 * estruturados se atualizam sozinhos. Datas em ISO com fuso de São Paulo. O horário NÃO foi informado:
 * por convenção as datas usam 00:00 e o site nunca mostra hora. Datas passadas saem da agenda sozinhas.
 */
const dia = (d: string) => `${d}T00:00:00-03:00`;
const turma = (
  id: string,
  courseId: string,
  category: CategoriaId,
  city: string,
  inicio: string | null,
  fim: string | null,
  extra: Partial<Turma> = {},
): Turma => ({
  id,
  courseId,
  title: null,
  category,
  description: null,
  startDate: inicio ? dia(inicio) : null,
  endDate: fim ? dia(fim) : null,
  city,
  state: "RS",
  image: null,
  status: inicio ? "confirmed" : "planned",
  registrationUrl: null,
  contactUrl: null,
  featured: false,
  updatedAt: "2026-12-30T18:30:00-03:00",
  local: null,
  horario: null,
  vagas: null,
  instrutores: [],
  registros: [],
  ...extra,
});

const UE = "urgencia-emergencia" as const;
const PC = "procedimentos-pratica-clinica" as const;

export const TURMAS: Turma[] = [
  turma("puncao-coleta-poa-2027-01", "puncao-coleta", PC, "Porto Alegre", "2027-01-09", "2027-01-10"),
  turma("aph-sbv-tapejara-2027-01", "aph-sbv", UE, "Tapejara", "2027-01-22", "2027-01-24", {
    dias: ["2027-01-22", "2027-01-24"],
    // PENDENTE: o diagnóstico diz "22 e 24". Confirmar se as aulas são só nos dias 22 e 24 ou de 22 a 24.
    pendencia: "Confirmar se as aulas acontecem somente em 22 e 24/01 ou durante todo o intervalo (22 a 24/01).",
  }),
  turma("puncao-coleta-passo-fundo-2027-01", "puncao-coleta", PC, "Passo Fundo", "2027-01-23", "2027-01-24"),
  // PENDENTE: "27 e 28 de janeiro" foi informado dentro de "Março". Não publicar como data definitiva.
  turma("aph-sbv-poa-2027", "aph-sbv", UE, "Porto Alegre", null, null, {
    pendencia: "Data divergente: \"27 e 28 de janeiro\" listado na seção Março. Confirmar mês e dias.",
  }),
  turma("neonatal-pediatrica-poa-2027-04", "urgencia-neonatal-pediatrica", UE, "Porto Alegre", "2027-04-10", null),
  turma("puncao-coleta-erechim-2027-04", "puncao-coleta", PC, "Erechim", "2027-04-17", "2027-04-18"),
  turma("aph-sbv-passo-fundo-2027-04", "aph-sbv", UE, "Passo Fundo", "2027-04-24", "2027-04-25"),
  turma("emergencias-clinicas-poa-2027-05", "emergencias-clinicas", UE, "Porto Alegre", "2027-05-15", null),
  // PENDENTE: "05 e 06 – APH e SBV e Punção e Coleta – Santa Maria". Publicado como duas turmas na mesma
  // data; confirmar se são capacitações independentes ou um combo (se combo, unir em uma turma só).
  turma("aph-sbv-santa-maria-2027-06", "aph-sbv", UE, "Santa Maria", "2027-06-05", "2027-06-06", {
    pendencia: "Confirmar se APH e SBV e Punção e Coleta Venosa em Santa Maria são turmas independentes ou um combo.",
  }),
  turma("puncao-coleta-santa-maria-2027-06", "puncao-coleta", PC, "Santa Maria", "2027-06-05", "2027-06-06", {
    pendencia: "Confirmar se APH e SBV e Punção e Coleta Venosa em Santa Maria são turmas independentes ou um combo.",
  }),
];

// ───────────────────────────── Metodologia, mídias, docentes ─────────────────────────────

export const ETAPAS: Etapa[] = [
  { id: "teoria", n: "01", nome: "Aprendizado", texto: "Fundamentos técnicos de cada capacitação.", midia: null },
  { id: "treinamento", n: "02", nome: "Treinamento", texto: "Exercícios, demonstrações e atividades práticas.", midia: null },
  { id: "simulacao", n: "03", nome: "Simulação", texto: "Aplicação dos conteúdos em cenários simulados, quando previstos no curso.", midia: null },
];

export const MIDIAS = {
  /** Depoimentos reais e autorizados (de preferência de alunos com mais de uma capacitação). */
  depoimentos: [] as { nome: string; texto: string; cursos: string[]; foto: Midia | null }[],
  /** Vídeo ou foto do hero (treinamento real). Com vídeo, sem som e com poster. */
  hero: null as Midia | null,
  /**
   * Vídeo de fundo do hero (V11). Trocar o arquivo não muda o layout: basta `src` (MP4 H.264, ~10–20 s,
   * sem som, até ~4 MB) e `poster` (JPG do primeiro quadro). `provisorio: true` exibe "Imagem
   * ilustrativa" no canto: mídia de banco NUNCA é apresentada como registro da GETESP.
   * PENDENTE: não há vídeo da GETESP no acervo; enquanto `null`, o hero usa a composição gráfica.
   */
  heroVideo: null as { src: string; poster: string; provisorio: boolean; credito?: string } | null,
  /** Foto do bloco "A GETESP" (escola, sala de aula, equipe). */
  escola: null as Midia | null,
  instituicoes: null as Midia | null,
  /** Foto profissional do Marcelo para o bloco "Experiência compartilhada". `null`: composição tipográfica. */
  marcelo: null as Midia | null,
  /** Galeria "A GETESP na prática" (aulas, instrutores, equipamentos). Vazia: o bloco não aparece. */
  galeria: [
    {
      // Enviada pela equipe em 2026-12-20 (Desktop/getesp). Uso de imagem: "sem restrições" (diagnóstico 6.5).
      tipo: "imagem",
      src: "/images/site-getesp/turma-certificados.jpg",
      alt: "Alunos de uma turma da GETESP exibem seus certificados ao ar livre, ao lado de uma ambulância e do banner da GETESP.",
      legenda: "Turma GETESP com seus certificados.",
      formato: "paisagem",
    },
  ] as Midia[],
};

// ───────────────────────────── Equipe ─────────────────────────────

const pendente = (nome: string, grupo: Integrante["grupo"], cargo: string | null, pendencia: string): Integrante => ({
  id: nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  nome,
  grupo,
  cargo,
  identificacao: null,
  formacao: [],
  area: null,
  resumo: null,
  foto: null,
  validado: false,
  pendencia,
});

const SEM_FOTO = "Foto original autorizada, formação e área conforme o criativo oficial; validação do Marcelo.";

/**
 * Nomes que aparecem nos materiais públicos da GETESP (referência do briefing V6). Nenhum está publicado:
 * faltam fotos originais autorizadas e a validação das apresentações. O bloco "Nossa equipe" só mostra
 * quem estiver completo (`validado` + foto); com ninguém completo, o bloco não aparece.
 */
export const EQUIPE: Integrante[] = [
  pendente("Marcelo Dell'Aglio Gomes", "direcao", "Diretor GETESP", SEM_FOTO),
  pendente("Daiane", "direcao", "Direção administrativa", `Confirmar o nome completo. ${SEM_FOTO}`),
  pendente("Jessica Teloken", "instrutores", null, `Confirmar cargo. ${SEM_FOTO}`),
  pendente("Tania de Oliveira", "instrutores", null, `Confirmar cargo. ${SEM_FOTO}`),
  pendente("Ana Carolina Stein", "instrutores", null, `Confirmar cargo. ${SEM_FOTO}`),
  pendente("Aline Moraes de Abreu", "instrutores", null, `Confirmar cargo. ${SEM_FOTO}`),
  pendente("Márcia de Oliveira", "instrutores", null, `Conferir nome, vínculo e cargo na publicação original. ${SEM_FOTO}`),
  pendente("Winch (nome a confirmar)", "instrutores", null, `Identificar nome completo, vínculo e cargo na publicação original. ${SEM_FOTO}`),
];

/** Integrantes que podem aparecer no site: apresentação validada e foto real. */
export const equipePublicada = (equipe: Integrante[] = EQUIPE) => equipe.filter((p) => p.validado && p.foto !== null && Boolean(p.cargo));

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
  /**
   * O que o aluno recebe, conforme o Marcelo no diagnóstico (4.3, 2026-12-30). Sem emissor nem
   * reconhecimento oficial: isso só entra com documentação.
   */
  entregas: [
    { cursoId: "aph-sbv", texto: "2 certificados e a carteirinha de socorrista" },
    { cursoId: "puncao-coleta", texto: "1 certificado" },
  ] as { cursoId: string; texto: string }[],
};

// ───────────────────────────── Cidades (V12) ─────────────────────────────

/**
 * Cidades atendidas, com coordenadas reais (para "a cidade mais próxima com data") e a posição no
 * mapa do RS (`mapa.tsx`, contorno da malha oficial do IBGE, projeção equirretangular 600 px).
 * Página própria em `/site/getesp/cidades/[id]`.
 */
export type Cidade = { id: string; nome: string; uf: string; lat: number; lon: number; x: number; y: number };

export const CIDADES: Cidade[] = [
  { id: "porto-alegre", nome: "Porto Alegre", uf: "RS", lat: -30.0346, lon: -51.2177, x: 484.8, y: 259.4 },
  { id: "passo-fundo", nome: "Passo Fundo", uf: "RS", lat: -28.262, lon: -52.4064, x: 394.5, y: 103.1 },
  { id: "tapejara", nome: "Tapejara", uf: "RS", lat: -28.0683, lon: -52.0097, x: 424.6, y: 86 },
  { id: "erechim", nome: "Erechim", uf: "RS", lat: -27.6336, lon: -52.2736, x: 404.5, y: 47.7 },
  { id: "santa-maria", nome: "Santa Maria", uf: "RS", lat: -29.6842, lon: -53.8069, x: 288, y: 228.5 },
];

export const cidadePorNome = (nome: string | null) => CIDADES.find((c) => c.nome === nome) ?? null;
export const cidadePorId = (id: string | null) => CIDADES.find((c) => c.id === id) ?? null;

// ───────────────────────────── Mural de turmas (V12) ─────────────────────────────

/**
 * Registro de uma turma realizada. Os campos desconhecidos ficam `null` e simplesmente não aparecem:
 * nunca se atribui curso, cidade ou data a uma foto sem confirmação. Turmas com `registros` entram
 * no mural sozinhas (ver `muralCompleto` em cronograma.ts).
 */
export type RegistroMural = { id: string; cursoId: string | null; cidade: string | null; data: string | null; foto: Midia };

export const MURAL: RegistroMural[] = [
  // Única foto real do acervo. Curso, cidade e data da turma não foram informados.
  { id: "turma-certificados", cursoId: null, cidade: null, data: null, foto: MIDIAS.galeria[0] },
];

// ───────────────────────────── Validações pendentes (V12) ─────────────────────────────

export const VALIDACOES = {
  /** Lei 13.722/2018 (Lei Lucas): textos de adequação legal só depois de revisão jurídica. */
  escolasJuridico: false,
  /** Representações técnicas dos gestos (vídeo, foto ou desenho) validadas pelo Marcelo. */
  gestosTecnicos: false,
  /** Referência de 100 a 120 compressões por minuto confirmada pela GETESP para o compasso. */
  compasso: false,
};

/** Versão do aviso de privacidade dos pedidos de aviso de turma (gravada em cada registro). */
export const AVISO_PRIVACIDADE_VERSAO = "2026-12-31";

// ───────────────────────────── Endereços ─────────────────────────────

export const ROTA = "/site/getesp";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

/** O Google só indexa quando existir ao menos um canal oficial de contato. */
export const pronto = (c = INSTITUICAO.contatos) => Boolean(c.whatsapp || c.telefone || c.email);
