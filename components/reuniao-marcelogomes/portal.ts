/**
 * Base comum do portal GETESP: o que cliente E equipe podem ver. Vai para o navegador do cliente,
 * então nada interno ou de etapa bloqueada pode morar aqui (isso fica em `conteudo.ts`, que só a
 * equipe e o servidor carregam).
 *
 * Os `id` são identificadores ESTÁVEIS gravados no banco: o texto pode mudar, o `id` não.
 */

export type Perfil = "cliente" | "equipe";
export type Contagem = { feitos: number; total: number };

// ── Diagnóstico ────────────────────────────────────────────────────────────────────────────────

export type Pergunta = { id: string; texto: string; apoio: string; tipo?: "operacional" };
export type Secao = { id: string; titulo: string; texto: string; perguntas: Pergunta[] };

/**
 * As 24 perguntas aprovadas mantêm o identificador de origem (`posicionamento.01`...). As seis com prefixo
 * `objetivos.`, `referencias.` e `execucao.` foram acrescentadas por serem necessárias à produção.
 */
export const SECOES: Secao[] = [
  {
    id: "objetivos", titulo: "Objetivos e Expectativas", texto: "O que você espera deste projeto e o que vai considerar sucesso.",
    perguntas: [
      { id: "posicionamento.01", texto: "Se daqui a seis meses o posicionamento funcionar, o que estará diferente?", apoio: "Mais matrículas, contratos com empresas, reconhecimento, maior ticket ou convites profissionais?" },
      { id: "objetivos.indispensavel", texto: "O que não pode faltar nos seis vídeos e nos dois perfis?", apoio: "Pense no que você faria questão de ver pronto no dia da entrega." },
    ],
  },
  {
    id: "posicionamento", titulo: "Posicionamento e Propósito", texto: "História, valores, diferencial, percepção desejada e transformação entregue.",
    perguntas: [
      { id: "posicionamento.05", texto: "Qual momento da trajetória da GETESP e de Marcelo melhor representa seu propósito?", apoio: "Conte histórias reais: dificuldades, decisões importantes e transformações." },
      { id: "posicionamento.02", texto: "Qual transformação a GETESP entrega além do certificado?", apoio: "O que o aluno ou a equipe não conseguia fazer antes e passa a conseguir depois?" },
      { id: "posicionamento.03", texto: "Por que alguém deveria escolher a GETESP em vez de outra instituição?", apoio: "Pense na experiência do aluno, metodologia, estrutura, professores e resultados. O que pode ser comprovado por imagens, documentos ou depoimentos?" },
      { id: "posicionamento.06", texto: "O que a GETESP não abre mão de fazer, mesmo quando isso representa mais trabalho ou custo?", apoio: "Valores que aparecem na prática, não só no discurso institucional." },
      { id: "posicionamento.04", texto: "Que percepção o público deve ter ao entrar nos perfis digitais?", apoio: "Quais três atributos queremos transmitir? O que não queremos parecer?" },
    ],
  },
  {
    id: "publicos", titulo: "Públicos e Mercado", texto: "Alunos, profissionais e empresas: como decidem, o que temem e do que precisam.",
    perguntas: [
      { id: "publicos.01", texto: "Quem é o aluno ideal da GETESP atualmente?", apoio: "Estudante, técnico, enfermeiro ou outro profissional? Em qual fase da carreira?" },
      { id: "publicos.02", texto: "Quem compra, quem utiliza e quem influencia a decisão?", apoio: "Diferencie matrículas individuais de contratos empresariais." },
      { id: "publicos.03", texto: "Qual é o principal medo ou objeção antes da matrícula?", apoio: "Preço, insegurança técnica, falta de tempo, deslocamento, certificado ou confiança?" },
      { id: "publicos.04", texto: "O que normalmente motiva uma empresa a contratar um treinamento?", apoio: "Necessidade de capacitação, padronização, segurança, auditoria ou expansão da equipe?" },
      { id: "publicos.05", texto: "Em quais canais, perfis e referências esse público presta atenção?", apoio: "Instagram, grupos profissionais, associações, eventos e indicações." },
      { id: "publicos.06", texto: "Quais são as perguntas mais frequentes que chegam ao WhatsApp comercial?", apoio: "Dúvidas e objeções recorrentes podem virar conteúdo. Se puder, escreva como o cliente pergunta." },
    ],
  },
  {
    id: "produtos", titulo: "Produtos e Ofertas", texto: "Cursos, treinamentos, rentabilidade, prioridades e oportunidades comerciais.",
    perguntas: [
      { id: "produtos.01", texto: "Quais são os três treinamentos mais vendidos e quais apresentam melhor rentabilidade?", apoio: "Se os mais vendidos não forem os mais rentáveis, explique a diferença." },
      { id: "produtos.02", texto: "Qual capacitação deve receber prioridade comercial no primeiro trimestre de 2027?", apoio: "E por quê: demanda, margem, turma aberta ou posicionamento?" },
      { id: "produtos.03", texto: "O que o aluno recebe na prática e como funciona a experiência de aprendizagem?", apoio: "Do primeiro dia ao certificado: aulas, prática, materiais e acompanhamento." },
      { id: "produtos.04", texto: "Como funcionam os treinamentos sob medida para hospitais, instituições e empresas?", apoio: "Formato, duração, quem participa e como o treinamento é adaptado." },
      { id: "produtos.05", texto: "Qual caminho o cliente percorre desde assistir a um vídeo até efetuar a inscrição?", apoio: "Para onde ele vai, quem atende, o que recebe e onde costuma desistir?" },
    ],
  },
  {
    id: "comunicacao", titulo: "Comunicação e Presença", texto: "O papel de Marcelo, a linguagem da GETESP, referências e presença digital.",
    perguntas: [
      { id: "comunicacao.01", texto: "Qual deve ser o papel de Marcelo na construção da autoridade da GETESP?", apoio: "Rosto da instituição, referência técnica, gestor ou presença pontual?" },
      { id: "comunicacao.02", texto: "Como Marcelo deseja ser percebido profissionalmente?", apoio: "O que colegas, alunos e empresas deveriam dizer sobre você?" },
      { id: "comunicacao.03", texto: "Qual linguagem melhor representa a instituição?", apoio: "Direta, técnica, documental, didática, inspiradora ou provocativa?" },
      { id: "referencias.perfis", texto: "Quais perfis, marcas ou vídeos você admira e usaria como referência?", apoio: "De qualquer área. Cole os links ou nomes e diga o que chama sua atenção em cada um." },
      { id: "comunicacao.05", texto: "Quais canais atualmente geram oportunidades comerciais?", apoio: "Indicação, Instagram, WhatsApp, eventos, parcerias: de onde vêm alunos e contratos hoje?" },
    ],
  },
  {
    id: "execucao", titulo: "Mercado e Execução", texto: "Concorrentes, agenda de cursos, disponibilidade para captação e materiais.",
    perguntas: [
      { id: "execucao.concorrentes", texto: "Quem são os principais concorrentes da GETESP e o que eles fazem bem?", apoio: "Nomes ou links. Diga também o que você faz melhor do que eles." },
      { id: "execucao.agenda", tipo: "operacional", texto: "Quais cursos e turmas já têm data nos próximos meses?", apoio: "Nome do curso, data e local. Aulas reais podem ajudar na gravação e na divulgação." },
      { id: "execucao.disponibilidade", tipo: "operacional", texto: "Em quais dias, horários e local você pode nos receber para as quatro horas de captação?", apoio: "Liste mais de uma opção. A Procreating estará em recesso de 23/12 a 04/01." },
      { id: "produtos.06", tipo: "operacional", texto: "Quais produtos, equipamentos, ambientes e experiências podemos mostrar visualmente para comprovar qualidade?", apoio: "Salas, laboratórios, simuladores, aulas práticas e bastidores." },
      { id: "comunicacao.04", tipo: "operacional", texto: "Quais imagens, ambientes, pessoas ou procedimentos podem ou não aparecer nos conteúdos?", apoio: "Considere autorizações de imagem, pacientes, parceiros e locais restritos." },
      { id: "execucao.materiais", tipo: "operacional", texto: "Quais materiais você já tem para nos enviar?", apoio: "Logotipo, fotos, vídeos, documentos, depoimentos e certificados. Diga o que existe e onde está." },
      { id: "comunicacao.06", tipo: "operacional", texto: "Quem será responsável pela manutenção e aprovação dos perfis após a entrega?", apoio: "Nome e função. Não envie senhas: os acessos serão feitos pelos mecanismos oficiais da Meta." },
    ],
  },
];

export const PERGUNTAS_IDS = SECOES.flatMap((s) => s.perguntas.map((p) => p.id));
export const secaoDaPergunta = (id: string) => SECOES.find((s) => s.perguntas.some((p) => p.id === id));
export const TEXTO_MAX = 50_000;

export type Resposta = { texto: string; versao: number; em: number };
type ComTexto = Record<string, { texto: string } | undefined>;

/** Só espaços ou linhas em branco não é resposta. */
export const respondida = (r: ComTexto, id: string) => (r[id]?.texto ?? "").trim() !== "";
export const contarSecao = (r: ComTexto, s: Secao): Contagem => ({ feitos: s.perguntas.filter((p) => respondida(r, p.id)).length, total: s.perguntas.length });
export const contarDiagnostico = (r: ComTexto): Contagem => ({ feitos: PERGUNTAS_IDS.filter((id) => respondida(r, id)).length, total: PERGUNTAS_IDS.length });
export const primeiraPendente = (r: ComTexto) => PERGUNTAS_IDS.find((id) => !respondida(r, id)) ?? null;
/** Para baixo: 100% só aparece quando tudo estiver de fato concluído. */
export const porcento = (c: Contagem) => (c.total ? Math.floor((c.feitos / c.total) * 100) : 0);

// ── Jornada ────────────────────────────────────────────────────────────────────────────────────

export const JORNADA = [
  { id: "diagnostico", titulo: "Diagnóstico Estratégico", texto: "Marcelo responde às perguntas sobre a empresa, o mercado, seus públicos e seus objetivos." },
  { id: "planejamento", titulo: "Inteligência e Planejamento", texto: "A Procreating organiza as informações, analisa o mercado, define o posicionamento e constrói o mapa mental estratégico." },
  { id: "roteiros", titulo: "Criação dos Roteiros", texto: "Desenvolvimento dos seis roteiros audiovisuais, divididos entre autoridade e aquisição." },
  { id: "validacao", titulo: "Validação Criativa", texto: "Apresentação das ideias, alinhamentos e aprovação dos conceitos." },
  { id: "producao", titulo: "Produção Audiovisual", texto: "Captação presencial, entrevistas, imagens institucionais e materiais complementares." },
  { id: "pos", titulo: "Pós-produção", texto: "Edição, finalização, identidade visual e ajustes dos vídeos." },
  { id: "digital", titulo: "Estruturação Digital", texto: "Organização dos perfis GETESP e Marcelo Gomes, bios, destaques, conteúdos fixados e configurações necessárias." },
  { id: "entrega", titulo: "Entrega e Próximos Caminhos", texto: "Conclusão das entregas contratadas e identificação de oportunidades de continuidade." },
] as const;
export type JornadaId = (typeof JORNADA)[number]["id"];
/** O cronograma detalhado é liberado à parte: acompanha o projeto inteiro, não é uma etapa. */
export type EtapaPortalId = JornadaId | "cronograma";
export const ETAPAS_PORTAL: { id: EtapaPortalId; titulo: string }[] = [...JORNADA, { id: "cronograma", titulo: "Cronograma Detalhado" }];

export const STATUS_ETAPA = {
  bloqueada: "Bloqueada", disponivel: "Disponível", em_andamento: "Em andamento", aguardando_cliente: "Aguardando cliente", em_revisao: "Em revisão", concluida: "Concluída",
} as const;
export type StatusEtapa = keyof typeof STATUS_ETAPA;
export const ACESSO_ETAPA = { bloqueada: "Bloqueada", visualizacao: "Liberada para visualização", aprovacao: "Liberada para aprovação", concluida: "Concluída" } as const;
export type AcessoEtapa = keyof typeof ACESSO_ETAPA;

export type SituacaoEtapa = { status: StatusEtapa; acesso: AcessoEtapa; liberada_em: number | null; em: number };
export type Etapas = Record<EtapaPortalId, SituacaoEtapa>;
export type Aprovacao = { etapa: string; item: string; decisao: "aprovado" | "ajustes"; comentario: string; em: number };

/** A decisão mais recente de cada item (a lista chega em ordem de registro). */
export const ultimaDecisao = (lista: Aprovacao[], etapa: string, item: string) => lista.findLast((a) => a.etapa === etapa && a.item === item) ?? null;

/**
 * Progresso real do projeto: cada uma das oito etapas vale o mesmo. O diagnóstico avança conforme as
 * respostas; as demais só contam quando a equipe as conclui.
 */
export function progressoProjeto(etapas: Etapas, respostas: ComTexto) {
  const concluidas = JORNADA.filter((j) => etapas[j.id].status === "concluida").length;
  const d = contarDiagnostico(respostas);
  const parcial = etapas.diagnostico.status === "concluida" ? 0 : d.feitos / d.total;
  return { concluidas, total: JORNADA.length, percentual: Math.floor(((concluidas + parcial) / JORNADA.length) * 100 + 1e-9) };
}
/** Primeira etapa ainda não concluída; `null` = projeto concluído. */
export const etapaAtual = (etapas: Etapas) => JORNADA.find((j) => etapas[j.id].status !== "concluida") ?? null;

// ── O que o navegador do cliente recebe de uma etapa liberada (montado no servidor) ────────────

export type LinhaVista = { rotulo: string; titulo: string; texto?: string; lado?: string; feito?: boolean; link?: { url: string; texto: string } };
export type Vista = { blocos: { titulo: string; texto?: string; linhas: LinhaVista[] }[]; aprovar: { item: string; titulo: string; link?: string }[] };

export type LeituraCliente = {
  perfil: "cliente";
  respostas: Record<string, Resposta>;
  etapas: Etapas;
  aprovacoes: Aprovacao[];
  vistas: Partial<Record<EtapaPortalId, Vista>>;
  entrega: string;
};

// ── Datas confirmadas do projeto ───────────────────────────────────────────────────────────────

export const ENTREGA_PREVISTA = "2027-01-14";
export const DATAS = [
  { quando: "16/12/2026", nome: "Início de referência" },
  { quando: "23/12 a 04/01", nome: "Recesso da Procreating" },
  { quando: "05/01/2027", nome: "Retorno das atividades" },
  { quando: "Até 13/01/2027", nome: "Foco de execução e conferência" },
];
