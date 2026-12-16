/**
 * CONTEÚDO da reunião estratégica GETESP + Marcelo Gomes. Só texto e datas de referência: nada aqui
 * representa decisão tomada. O que a equipe registra vive no banco (ver `estado.ts`).
 *
 * Os `id` são identificadores ESTÁVEIS e formam a chave de gravação: o texto pode mudar, o `id` não.
 */

export type Item = { id: string; texto: string };

export const MODULOS = [
  { id: "visao-geral", titulo: "Visão Geral" },
  { id: "conducao", titulo: "Condução da Reunião" },
  { id: "posicionamento", titulo: "Posicionamento e Propósito" },
  { id: "publicos", titulo: "Públicos e Mercado" },
  { id: "produtos", titulo: "Produtos e Ofertas" },
  { id: "comunicacao", titulo: "Comunicação e Presença" },
  { id: "mercado", titulo: "Inteligência de Mercado" },
  { id: "mapa", titulo: "Mapa Mental" },
  { id: "videos", titulo: "Arquitetura dos 6 Vídeos" },
  { id: "distribuicao", titulo: "Estratégia de Distribuição" },
  { id: "captacao", titulo: "Planejamento de Captação" },
  { id: "cronograma", titulo: "Cronograma" },
  { id: "checklist", titulo: "Checklist Final" },
  { id: "decisoes", titulo: "Decisões e Próximos Passos" },
] as const;
export type ModuloId = (typeof MODULOS)[number]["id"];

export const BLOCOS: { id: string; tempo: string; nome: string; texto: string; modulos: ModuloId[] }[] = [
  { id: "norte", tempo: "00–10", nome: "Norte", texto: "O que queremos transformar nos próximos 90 dias?", modulos: ["posicionamento"] },
  { id: "negocio", tempo: "10–25", nome: "Negócio", texto: "Receita, cursos, margem, oportunidades e expansão.", modulos: ["produtos"] },
  { id: "audiencia", tempo: "25–45", nome: "Audiência", texto: "Públicos B2C e B2B, objeções e processo de decisão.", modulos: ["publicos"] },
  { id: "mercado", tempo: "45–60", nome: "Mercado", texto: "Concorrentes, alternativas e diferenciais.", modulos: ["mercado"] },
  { id: "narrativa", tempo: "60–80", nome: "Narrativa", texto: "GETESP, Marcelo e os seis conteúdos audiovisuais.", modulos: ["comunicacao", "videos"] },
  { id: "canais", tempo: "80–95", nome: "Canais", texto: "Presença digital, conversão e indicadores.", modulos: ["distribuicao"] },
  { id: "operacao", tempo: "95–110", nome: "Operação", texto: "Agenda, captação, aprovações e entrega.", modulos: ["captacao", "cronograma", "decisoes"] },
];

export type Pergunta = { id: string; texto: string; apoio?: string };
export type GrupoPerguntas = "posicionamento" | "publicos" | "produtos" | "comunicacao";

export const PERGUNTAS: Record<GrupoPerguntas, Pergunta[]> = {
  posicionamento: [
    { id: "01", texto: "Se daqui a seis meses o posicionamento funcionar, o que estará diferente?", apoio: "Mais matrículas, contratos com empresas, reconhecimento, maior ticket ou convites profissionais?" },
    { id: "02", texto: "Qual transformação a GETESP entrega além do certificado?", apoio: "O que o aluno ou equipe não conseguia fazer antes e passa a conseguir depois?" },
    { id: "03", texto: "Por que alguém deveria escolher a GETESP em vez de outra instituição?", apoio: "Quais diferenciais podem ser comprovados por imagens, documentos ou depoimentos?" },
    { id: "04", texto: "Que percepção o público deve ter ao entrar nos perfis digitais?", apoio: "Quais três atributos queremos transmitir? O que não queremos parecer?" },
    { id: "05", texto: "Qual momento da trajetória da GETESP e de Marcelo melhor representa seu propósito?", apoio: "Buscar histórias reais, dificuldades, decisões importantes e transformações." },
    { id: "06", texto: "O que a GETESP não abre mão de fazer, mesmo quando isso representa mais trabalho ou custo?", apoio: "Identificar valores que aparecem na prática e não somente no discurso institucional." },
  ],
  publicos: [
    { id: "01", texto: "Quem é o aluno ideal da GETESP atualmente?", apoio: "Estudante, técnico, enfermeiro ou outro profissional? Em qual fase da carreira?" },
    { id: "02", texto: "Quem compra, quem utiliza e quem influencia a decisão?", apoio: "Diferenciar matrículas individuais de contratos empresariais." },
    { id: "03", texto: "Qual é o principal medo ou objeção antes da matrícula?", apoio: "Preço, insegurança técnica, falta de tempo, deslocamento, certificado ou confiança?" },
    { id: "04", texto: "O que normalmente motiva uma empresa a contratar um treinamento?", apoio: "Necessidade de capacitação, padronização, segurança, auditoria ou expansão da equipe?" },
    { id: "05", texto: "Em quais canais, perfis e referências esse público presta atenção?", apoio: "Instagram, grupos profissionais, associações, eventos e indicações." },
    { id: "06", texto: "Quais são as perguntas mais frequentes que chegam ao WhatsApp comercial?", apoio: "Identificar dúvidas e objeções recorrentes que podem virar conteúdo." },
  ],
  produtos: [
    { id: "01", texto: "Quais são os três treinamentos mais vendidos e quais apresentam melhor rentabilidade?" },
    { id: "02", texto: "Qual capacitação deve receber prioridade comercial no primeiro trimestre de 2027?" },
    { id: "03", texto: "O que o aluno recebe na prática e como funciona a experiência de aprendizagem?" },
    { id: "04", texto: "Como funcionam os treinamentos sob medida para hospitais, instituições e empresas?" },
    { id: "05", texto: "Qual caminho o cliente percorre desde assistir a um vídeo até efetuar a inscrição?" },
    { id: "06", texto: "Quais produtos, equipamentos, ambientes e experiências podemos mostrar visualmente para comprovar qualidade?" },
  ],
  comunicacao: [
    { id: "01", texto: "Qual deve ser o papel de Marcelo na construção da autoridade da GETESP?" },
    { id: "02", texto: "Como Marcelo deseja ser percebido profissionalmente?" },
    { id: "03", texto: "Qual linguagem melhor representa a instituição?", apoio: "Direta, técnica, documental, didática, inspiradora ou provocativa?" },
    { id: "04", texto: "Quais imagens, ambientes, pessoas ou procedimentos podem ou não aparecer nos conteúdos?" },
    { id: "05", texto: "Quais canais atualmente geram oportunidades comerciais?" },
    { id: "06", texto: "Quem será responsável pela manutenção e aprovação dos perfis após a entrega?" },
  ],
};

export const APROFUNDAR_PRODUTOS = [
  "Cursos prioritários", "Preços e margem", "Capacidade de turmas", "Datas de próximas capacitações", "Capacidade comercial",
  "Demanda recorrente", "Diferenciais comprováveis", "Processo de inscrição", "Atendimento por WhatsApp",
];

export type ChecklistId = "comunicacao" | "mercado" | "mapa" | "vitrine" | "captacao" | "final";

export const CHECKLISTS: Record<ChecklistId, Item[]> = {
  comunicacao: [
    { id: "identidade", texto: "Identidade GETESP discutida" },
    { id: "marcelo", texto: "Posicionamento pessoal de Marcelo discutido" },
    { id: "tom", texto: "Tom de voz discutido" },
    { id: "referencias", texto: "Referências visuais analisadas" },
    { id: "imagem", texto: "Limites de uso de imagem discutidos" },
    { id: "aprovacao", texto: "Responsabilidades de aprovação definidas" },
  ],
  mercado: [
    { id: "posicionamento", texto: "Posicionamento dos concorrentes analisado" },
    { id: "ofertas", texto: "Ofertas e cursos comparados" },
    { id: "visual", texto: "Comunicação visual comparada" },
    { id: "provas", texto: "Provas de autoridade identificadas" },
    { id: "jornada", texto: "Jornada comercial avaliada" },
    { id: "diferenciais", texto: "Diferenciais potenciais identificados" },
  ],
  mapa: [
    { id: "reuniao", texto: "Reunião realizada" },
    { id: "gravacao", texto: "Gravação Plaud concluída" },
    { id: "transcricao", texto: "Transcrição obtida" },
    { id: "fatos", texto: "Fatos e hipóteses separados" },
    { id: "categorias", texto: "Informações categorizadas" },
    { id: "mapa", texto: "Mapa mental desenvolvido" },
    { id: "validacao", texto: "Estratégia validada com Marcelo" },
    { id: "roteiros", texto: "Seis roteiros aprovados" },
  ],
  vitrine: [
    { id: "getesp-foto", texto: "Foto de perfil GETESP" },
    { id: "getesp-bio", texto: "Biografia GETESP" },
    { id: "getesp-destaques", texto: "Destaques GETESP" },
    { id: "getesp-fixadas", texto: "Publicações fixadas GETESP" },
    { id: "marcelo-foto", texto: "Foto de perfil Marcelo" },
    { id: "marcelo-bio", texto: "Biografia Marcelo" },
    { id: "marcelo-destaques", texto: "Destaques Marcelo" },
    { id: "marcelo-fixadas", texto: "Publicações fixadas Marcelo" },
    { id: "meta", texto: "Meta Business verificado" },
    { id: "canais", texto: "Canais comerciais conectados" },
    { id: "manutencao", texto: "Responsável pela manutenção definido" },
  ],
  captacao: [
    { id: "data", texto: "Data e horário confirmados" },
    { id: "local", texto: "Local definido" },
    { id: "marcelo", texto: "Marcelo disponível" },
    { id: "professores", texto: "Professores confirmados" },
    { id: "participantes", texto: "Participantes confirmados" },
    { id: "ambiente", texto: "Ambiente preparado" },
    { id: "equipamentos", texto: "Equipamentos disponíveis" },
    { id: "materiais", texto: "Materiais de apoio separados" },
    { id: "roteiros", texto: "Roteiros aprovados" },
    { id: "autorizacoes", texto: "Autorizações de imagem verificadas" },
    { id: "drone", texto: "Drone avaliado conforme viabilidade" },
    { id: "aprovador", texto: "Responsável pela aprovação confirmado" },
  ],
  final: [
    { id: "objetivo", texto: "Objetivo principal dos próximos 90 dias definido" },
    { id: "publico", texto: "Público prioritário identificado" },
    { id: "b2b", texto: "Cliente B2B caracterizado" },
    { id: "produto", texto: "Produto ou curso prioritário definido" },
    { id: "diferenciais", texto: "Posicionamento e diferenciais discutidos" },
    { id: "tom", texto: "Tom de voz e percepção desejada alinhados" },
    { id: "autoridade", texto: "Temas dos três vídeos de autoridade validados" },
    { id: "aquisicao", texto: "Temas dos três vídeos de aquisição validados" },
    { id: "provas", texto: "Provas visuais e materiais identificados" },
    { id: "perfis", texto: "Estrutura dos dois perfis alinhada" },
    { id: "acessos", texto: "Acessos administrativos organizados" },
    { id: "local", texto: "Local de captação definido" },
    { id: "data", texto: "Data de captação definida" },
    { id: "pessoas", texto: "Pessoas necessárias confirmadas" },
    { id: "aprovador", texto: "Responsável pelas aprovações definido" },
    { id: "prazos", texto: "Prazos de retorno alinhados" },
    { id: "entrega", texto: "Entrega final confirmada" },
  ],
};

export const HIPOTESES = [
  "A aprendizagem prática pode representar um diferencial competitivo da GETESP.",
  "Alunos individuais e compradores institucionais possuem comportamentos, objeções e jornadas diferentes.",
  "Segurança, confiança e aplicabilidade prática podem ter grande influência na decisão de compra.",
  "Demonstrações reais, estrutura física, instrutores e depoimentos podem fortalecer o posicionamento.",
];
export const BENCHMARKS = ["CTEAP", "Kris Reis", "HCPA / PICCAP", "Coren-RS"];
export const TOTAL_REFERENCIAS = 5;

export const RAMOS: { id: string; nome: string; topicos: string[]; modulo: ModuloId }[] = [
  { id: "proposito", nome: "Propósito", topicos: ["História", "Essência", "Visão", "Transformação"], modulo: "posicionamento" },
  { id: "publico", nome: "Público", topicos: ["Alunos", "Profissionais", "Empresas", "Dores e objeções"], modulo: "publicos" },
  { id: "oferta", nome: "Oferta", topicos: ["Cursos", "Treinamentos", "Prioridades", "Oportunidades"], modulo: "produtos" },
  { id: "provas", nome: "Provas", topicos: ["Estrutura", "Equipamentos", "Professores", "Experiências", "Resultados"], modulo: "videos" },
  { id: "linguagem", nome: "Linguagem", topicos: ["Identidade institucional", "Posicionamento de Marcelo", "Comunicação"], modulo: "comunicacao" },
  { id: "distribuicao", nome: "Distribuição", topicos: ["Redes sociais", "Vídeos", "Jornada comercial", "Conversão"], modulo: "distribuicao" },
];

export const VIDEOS = [
  { id: "A01", grupo: "Autoridade", titulo: "A origem da GETESP", conceito: "A história da instituição e o problema que motivou sua criação.", objetivo: "Construir confiança e identificação.", publico: "Quem ainda não conhece a GETESP.", provas: "Trajetória, arquivos, marcos e equipe." },
  { id: "A02", grupo: "Autoridade", titulo: "Treinar é viver a prática", conceito: "Demonstrar estrutura, metodologia, equipamentos e experiências de aprendizagem.", objetivo: "Tornar a qualidade visível.", publico: "Alunos e profissionais avaliando onde se capacitar.", provas: "Aulas reais, prática, professores e simulações." },
  { id: "A03", grupo: "Autoridade", titulo: "Quem sustenta o ensino", conceito: "Apresentar Marcelo e a experiência de quem conduz as capacitações.", objetivo: "Construir autoridade humana e profissional.", publico: "Alunos e contratantes que buscam referência técnica.", provas: "Histórico, credenciais, experiência e relatos." },
  { id: "C01", grupo: "Aquisição", titulo: "Pronto para a próxima etapa?", conceito: "Conteúdo voltado aos estudantes e suas inseguranças profissionais.", objetivo: "Despertar interesse em matrículas.", publico: "Estudantes da área da saúde.", provas: "Curso prioritário, experiência e próxima turma." },
  { id: "C02", grupo: "Aquisição", titulo: "Atualização que se sente", conceito: "Mostrar o valor da atualização prática para profissionais de saúde.", objetivo: "Despertar demanda por capacitação.", publico: "Profissionais de saúde em atividade.", provas: "Simulações, professores e aplicações práticas." },
  { id: "C03", grupo: "Aquisição", titulo: "Equipes mais preparadas", conceito: "Conteúdo voltado a empresas e instituições que precisam capacitar equipes.", objetivo: "Gerar oportunidades comerciais B2B.", publico: "Empresas e instituições.", provas: "Treinamentos empresariais, casos reais e metodologia." },
] as const;

export const FUNIL = [
  { etapa: "Topo", nome: "Descoberta", texto: "História, identificação e alcance." },
  { etapa: "Meio", nome: "Consideração", texto: "Método, estrutura, diferenciais e provas." },
  { etapa: "Fundo", nome: "Decisão", texto: "Ofertas, cursos, datas e contato comercial." },
];
export const INDICADORES_SUGERIDOS = ["Alcance", "Visualizações", "Retenção", "Visitas aos perfis", "Cliques", "Conversas iniciadas", "Leads", "Matrículas"];

export const ROTEIRO_CAPTACAO = [
  { de: 0, ate: 20, texto: "Setup técnico, iluminação, áudio e fotografia." },
  { de: 20, ate: 65, texto: "Marcelo: trajetória, história e autoridade." },
  { de: 65, ate: 120, texto: "Estrutura, equipamentos, metodologia e prática." },
  { de: 120, ate: 160, texto: "Conteúdos de aquisição e chamadas comerciais." },
  { de: 160, ate: 205, texto: "Demonstrações, detalhes e banco de imagens." },
  { de: 205, ate: 240, texto: "Retratos, fachada, planos externos e backup." },
];

export const RECESSO = { inicio: "2026-12-23", fim: "2027-01-04", retorno: "2027-01-05" };
export const LIMITE_CAPTACAO = "2026-12-22";
export const ALTERNATIVA_CAPTACAO = ["2027-01-05", "2027-01-06"];

export const ETAPAS = [
  { id: "agendamento", nome: "Solicitação de informações e agendamento", inicio: "2026-12-16", fim: "2026-12-16" },
  { id: "reuniao", nome: "Reunião estratégica e pesquisa", inicio: "2026-12-17", fim: "2026-12-18" },
  { id: "roteiros", nome: "Mapa mental, arquitetura de conteúdo e aprovação dos roteiros", inicio: "2026-12-18", fim: "2026-12-21" },
  { id: "captacao", nome: "Janela preferencial para captação audiovisual", inicio: "2026-12-21", fim: "2026-12-22" },
  { id: "edicao", nome: "Edição dos seis vídeos e estruturação dos perfis", inicio: "2027-01-05", fim: "2027-01-08" },
  { id: "previa", nome: "Envio da primeira prévia", inicio: "2027-01-08", fim: "2027-01-08" },
  { id: "feedback", nome: "Feedback consolidado e ajustes", inicio: "2027-01-11", fim: "2027-01-12" },
  { id: "revisao", nome: "Revisão técnica e conferência final", inicio: "2027-01-13", fim: "2027-01-13" },
  { id: "entrega", nome: "Entrega do projeto", inicio: "2027-01-14", fim: "2027-01-14" },
] as const;
export type EtapaId = (typeof ETAPAS)[number]["id"];

export const PROVAS_SOLICITADAS: Item[] = [
  { id: "arquivos", texto: "Arquivos, fotos e marcos da trajetória" },
  { id: "credenciais", texto: "Histórico e credenciais de Marcelo" },
  { id: "relatos", texto: "Relatos e depoimentos de alunos" },
  { id: "empresas", texto: "Casos de treinamentos empresariais" },
  { id: "turmas", texto: "Curso prioritário e próximas turmas" },
  { id: "acessos", texto: "Acessos aos perfis e ao Meta Business" },
];
export const RESPONSABILIDADES: Item[] = [
  { id: "roteiros", texto: "Aprovação dos roteiros" },
  { id: "videos", texto: "Aprovação dos vídeos" },
  { id: "materiais", texto: "Envio dos materiais e provas" },
  { id: "perfis", texto: "Manutenção dos perfis após a entrega" },
];
export const PESSOAS = ["Marcelo Gomes", "Procreating", "GETESP"];
