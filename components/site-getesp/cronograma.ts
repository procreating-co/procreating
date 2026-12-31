/**
 * Lógica pura do cronograma: classificação, ordenação e textos das turmas.
 * A ordem NUNCA vem da posição no array: é calculada pela data, no fuso de São Paulo.
 */
import { CIDADES, CURSOS, CURSOS_PUBLICADOS, INSTITUICAO, ROTA, TURMAS, cidadePorNome, type Cidade, type Curso, type StatusTurma, type Turma } from "./dados";

export const FUSO = "America/Sao_Paulo";

const ISO_COMPLETO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const diaFmt = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" });

/** Data civil em São Paulo, "AAAA-MM-DD". */
export const diaSP = (d: Date) => diaFmt.format(d);

/** "AAAA-MM-DD" em São Paulo de uma data ISO completa; `null` se inválida ou incompleta. */
export function diaDaTurma(iso: string | null): string | null {
  if (!iso || !ISO_COMPLETO.test(iso)) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : diaSP(d);
}

export type Classificacao = {
  /** Confirmadas/abertas com data futura (ou em andamento), da mais próxima para a mais distante. */
  proximas: Turma[];
  /** Em planejamento (ou "confirmadas" sem data válida, que nunca são promovidas). */
  planejadas: Turma[];
  /** Encerradas ou já concluídas: fora da agenda pública. */
  historico: Turma[];
};

const porInicio = (a: Turma, b: Turma) => {
  const da = a.startDate ? new Date(a.startDate).getTime() : Infinity;
  const db = b.startDate ? new Date(b.startDate).getTime() : Infinity;
  return da - db || a.id.localeCompare(b.id);
};

/**
 * @param hoje data civil de referência em São Paulo ("AAAA-MM-DD"), por padrão o dia atual.
 */
export function classificar(turmas: Turma[], hoje: string = diaSP(new Date())): Classificacao {
  const proximas: Turma[] = [];
  const planejadas: Turma[] = [];
  const historico: Turma[] = [];

  for (const t of turmas) {
    if (t.status === "closed") {
      historico.push(t);
      continue;
    }
    const inicio = diaDaTurma(t.startDate);
    const fim = diaDaTurma(t.endDate) ?? inicio;
    // Já terminou: vai para o histórico, qualquer que seja o status declarado.
    if (fim && fim < hoje) {
      historico.push(t);
      continue;
    }
    if ((t.status === "confirmed" || t.status === "open") && inicio) proximas.push(t);
    else planejadas.push(t);
  }

  proximas.sort(porInicio);
  planejadas.sort(porInicio);
  historico.sort((a, b) => porInicio(b, a));
  return { proximas, planejadas, historico };
}

// ───────────────────────────── Textos ─────────────────────────────

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export type DataPartes = { dia: string; mes: string; mesLongo: string; ano: string };

export function partes(iso: string | null): DataPartes | null {
  const d = diaDaTurma(iso);
  if (!d) return null;
  const [ano, mes, dia] = d.split("-");
  const m = Number(mes) - 1;
  return { dia, mes: MESES[m], mesLongo: MESES_LONGOS[m], ano };
}

const UM_DIA = 86_400_000;

/** Dias de aula ("AAAA-MM-DD"): os específicos, se informados; senão o intervalo completo. */
export function diasDaTurma(t: Pick<Turma, "startDate" | "endDate" | "dias">): string[] {
  if (t.dias?.length) return [...t.dias].sort();
  const a = diaDaTurma(t.startDate);
  if (!a) return [];
  const b = diaDaTurma(t.endDate) ?? a;
  const out: string[] = [];
  for (let d = new Date(`${a}T12:00:00Z`); diaSP(d) <= b && out.length < 31; d = new Date(d.getTime() + UM_DIA)) out.push(diaSP(d));
  return out;
}

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/**
 * "14 de março de 2027" · "9 e 10 de janeiro de 2027" (dois dias seguidos ou dias específicos) ·
 * "14 a 16 de março de 2027" · "30 de março a 2 de abril de 2027".
 */
export function periodo(t: Pick<Turma, "startDate" | "endDate"> & { dias?: string[] }): string | null {
  const a = partes(t.startDate);
  if (!a) return null;
  const b = partes(t.endDate);
  const dia = (p: DataPartes) => String(Number(p.dia));
  if (!b || (a.dia === b.dia && a.mes === b.mes && a.ano === b.ano)) return `${dia(a)} de ${a.mesLongo} de ${a.ano}`;
  const dias = diasDaTurma(t);
  const mesmoMes = a.mes === b.mes && a.ano === b.ano;
  if (mesmoMes && (t.dias?.length || dias.length === 2)) return `${juntar(dias.map((d) => String(Number(d.slice(8)))))} de ${a.mesLongo} de ${a.ano}`;
  if (a.ano !== b.ano) return `${dia(a)} de ${a.mesLongo} de ${a.ano} a ${dia(b)} de ${b.mesLongo} de ${b.ano}`;
  if (a.mes !== b.mes) return `${dia(a)} de ${a.mesLongo} a ${dia(b)} de ${b.mesLongo} de ${a.ano}`;
  return `${dia(a)} a ${dia(b)} de ${a.mesLongo} de ${a.ano}`;
}

/** "16 jan 2027" */
export function dataCurta(iso: string | null) {
  const p = partes(iso);
  return p ? `${Number(p.dia)} ${p.mes.toLowerCase()} ${p.ano}` : null;
}

export const ROTULO_STATUS: Record<StatusTurma, string> = {
  confirmed: "Programada",
  open: "Inscrições abertas",
  planned: "Em planejamento",
  closed: "Encerrado",
};

export const cursoDe = (t: Turma, cursos: Curso[] = CURSOS) => cursos.find((c) => c.id === t.courseId) ?? null;
export const tituloDe = (t: Turma, cursos: Curso[] = CURSOS) => t.title ?? cursoDe(t, cursos)?.titulo ?? "Curso GETESP";
export const local = (t: Pick<Turma, "city" | "state">) => (t.city ? (t.state ? `${t.city} / ${t.state}` : t.city) : null);

// ───────────────────────────── Ações (somente destinos reais) ─────────────────────────────

export const linkWhatsapp = (mensagem: string, numero: string | null = INSTITUICAO.contatos.whatsapp) =>
  numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : null;

export function mensagemConsulta(titulo: string, quando?: string | null) {
  return quando ? `Olá! Gostaria de informações sobre a turma de ${titulo} (${quando}).` : `Olá! Gostaria de saber sobre a próxima turma de ${titulo}.`;
}

/** "nos dias 9 e 10 de janeiro de 2027" · "no dia 10 de abril de 2027". */
export function quandoFrase(t: Turma): string | null {
  const p = periodo(t);
  if (!p) return null;
  return diasDaTurma(t).length > 1 ? `nos dias ${p}` : `no dia ${p}`;
}

/**
 * Mensagem pronta para uma turma: o aluno não precisa explicar curso, cidade nem data.
 * "Olá! Gostaria de informações sobre a turma de Punção e Coleta Venosa em Porto Alegre, nos dias 9 e 10 de janeiro de 2027."
 */
export function mensagemTurma(t: Turma, cursos: Curso[] = CURSOS): string {
  const titulo = tituloDe(t, cursos);
  const onde = t.city ? ` em ${t.city}` : "";
  const quando = quandoFrase(t);
  return `Olá! Gostaria de informações sobre a turma de ${titulo}${onde}${quando ? `, ${quando}` : ""}.`;
}

export type Acao = { rotulo: string; href: string };

/**
 * CTA de uma turma ou curso, SEMPRE com destino real (link de inscrição, link da turma ou WhatsApp oficial):
 *  · com `registrationUrl` → "Inscrever-se";
 *  · confirmada/aberta → "Ver informações";
 *  · planejada ou só o curso → "Consultar próxima turma".
 * Sem nenhum destino real, devolve `null`: o botão não é exibido.
 */
export function acaoDaTurma(t: Turma | null, curso: Curso, whatsapp: string | null = INSTITUICAO.contatos.whatsapp): Acao | null {
  if (t?.registrationUrl) return { rotulo: "Inscrever-se", href: t.registrationUrl };
  const confirmada = t && (t.status === "confirmed" || t.status === "open") && diaDaTurma(t.startDate);
  const rotulo = confirmada ? "Consultar essa turma" : "Ver próximas datas";
  if (t?.contactUrl) return { rotulo, href: t.contactUrl };
  const mensagem = confirmada && t ? mensagemTurma(t, [curso]) : mensagemConsulta(t?.title ?? curso.titulo);
  const wa = linkWhatsapp(mensagem, whatsapp);
  return wa ? { rotulo, href: wa } : null;
}

// ───────────────────────────── Agenda (filtros) ─────────────────────────────

export type FiltroAgenda = { cidade: string | null; curso: string | null; mes?: string | null };

/** Chave "AAAA-MM" da turma (a mesma de `porMes`). */
export const mesDaTurma = (t: Pick<Turma, "startDate">) => diaDaTurma(t.startDate)?.slice(0, 7) ?? null;

export const filtrarAgenda = (proximas: Turma[], f: FiltroAgenda) =>
  proximas.filter(
    (t) => (!f.cidade || t.city === f.cidade) && (!f.curso || t.courseId === f.curso) && (!f.mes || mesDaTurma(t) === f.mes),
  );

/** Meses com turma: [{ id: "2027-01", nome: "Janeiro de 2027" }], em ordem cronológica. */
export const mesesDaAgenda = (proximas: Turma[]) =>
  porMes(proximas).map((m) => ({ id: mesDaTurma(m.turmas[0])!, nome: `${m.mes[0].toUpperCase()}${m.mes.slice(1)} de ${m.ano}` }));

/** Mensagem de interesse num curso, sem turma específica. */
export const mensagemCurso = (titulo: string) => `Olá! Gostaria de informações sobre o curso de ${titulo}.`;

/** Mensagem do atendimento corporativo. */
export const MENSAGEM_CORPORATIVA =
  "Olá! Gostaria de solicitar uma proposta de treinamento da GETESP para a equipe da minha instituição.";

/** Opções únicas na ordem em que aparecem na agenda (a turma mais próxima primeiro). */
export const cidadesDaAgenda = (proximas: Turma[]) => [...new Set(proximas.map((t) => t.city).filter((c): c is string => Boolean(c)))];
export const cursosDaAgenda = (proximas: Turma[]) => [...new Set(proximas.map((t) => t.courseId))];

/** Agrupa por mês ("AAAA-MM"), preservando a ordem cronológica. */
export function porMes(turmas: Turma[]): { chave: string; mes: string; ano: string; turmas: Turma[] }[] {
  const grupos: { chave: string; mes: string; ano: string; turmas: Turma[] }[] = [];
  for (const t of turmas) {
    const p = partes(t.startDate);
    if (!p) continue;
    const chave = `${p.ano}-${p.mes}`;
    const g = grupos.find((x) => x.chave === chave);
    if (g) g.turmas.push(t);
    else grupos.push({ chave, mes: p.mesLongo, ano: p.ano, turmas: [t] });
  }
  return grupos;
}

/** Turma mais próxima de um curso. */
export const proximaDoCurso = (cursoId: string, proximas: Turma[]) => proximas.find((t) => t.courseId === cursoId) ?? null;

export type CursoNaAgenda = { curso: Curso; turmas: Turma[] };

/**
 * Ordem do accordion de cursos:
 *  · cursos com turma futura confirmada primeiro, pela data mais próxima (cronológico);
 *  · depois os demais, na ordem do catálogo. Sem datas, nenhuma ordem cronológica é inventada.
 * @param proximas turmas já classificadas e ordenadas por `classificar`.
 */
export function cursosNaAgenda(proximas: Turma[], cursos: Curso[] = CURSOS_PUBLICADOS): CursoNaAgenda[] {
  const itens = cursos.map((curso) => ({ curso, turmas: proximas.filter((t) => t.courseId === curso.id) }));
  const comData = itens.filter((i) => i.turmas.length > 0).sort((a, b) => proximas.indexOf(a.turmas[0]) - proximas.indexOf(b.turmas[0]));
  return [...comData, ...itens.filter((i) => i.turmas.length === 0)];
}

// ───────────────────────────── Validação dos dados ─────────────────────────────

/** Erros de preenchimento (usado nos testes, para nunca publicar dado incoerente). */
export function validarTurma(t: Turma, cursos: Curso[] = CURSOS): string[] {
  const erros: string[] = [];
  const curso = cursos.find((c) => c.id === t.courseId);
  if (!curso) erros.push(`${t.id}: curso "${t.courseId}" não existe`);
  else if (!curso.publicado) erros.push(`${t.id}: curso "${t.courseId}" ainda não publicado (${curso.pendencia ?? "pendente"})`);
  else if (curso.categoria !== t.category) erros.push(`${t.id}: categoria diferente da do curso`);
  if (t.startDate && !ISO_COMPLETO.test(t.startDate)) erros.push(`${t.id}: startDate precisa ser ISO completo com fuso`);
  if (t.endDate && !ISO_COMPLETO.test(t.endDate)) erros.push(`${t.id}: endDate precisa ser ISO completo com fuso`);
  if (t.startDate && t.endDate && new Date(t.endDate) < new Date(t.startDate)) erros.push(`${t.id}: endDate antes de startDate`);
  if ((t.status === "confirmed" || t.status === "open") && !t.startDate) erros.push(`${t.id}: turma confirmada sem data`);
  if (t.status === "open" && !t.registrationUrl && !t.contactUrl && !INSTITUICAO.contatos.whatsapp) erros.push(`${t.id}: inscrições abertas sem destino real`);
  if (!ISO_COMPLETO.test(t.updatedAt)) erros.push(`${t.id}: updatedAt precisa ser ISO completo`);
  if (t.dias?.length) {
    const ini = diaDaTurma(t.startDate);
    const fim = diaDaTurma(t.endDate) ?? ini;
    if (t.dias.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || (ini && d < ini) || (fim && d > fim))) erros.push(`${t.id}: dias fora do intervalo da turma`);
  }
  return erros;
}

// ───────────────────────────── Explorador de turmas (V11) ─────────────────────────────

/**
 * Data compacta para a lista: "09–10 janeiro" · "22 e 24 janeiro" · "10 abril" · "30 março–2 abril".
 * O ano só aparece quando a turma não é do ano de referência.
 */
export function dataLinha(t: Pick<Turma, "startDate" | "endDate" | "dias">, anoRef?: string): string | null {
  const a = partes(t.startDate);
  if (!a) return null;
  const b = partes(t.endDate) ?? a;
  const d = (p: DataPartes) => p.dia;
  const ano = anoRef && a.ano !== anoRef ? ` ${a.ano}` : "";
  if (a.mes !== b.mes || a.ano !== b.ano) return `${d(a)} ${a.mesLongo}–${d(b)} ${b.mesLongo}${anoRef && b.ano !== anoRef ? ` ${b.ano}` : ""}`;
  if (t.dias?.length) return `${juntar(t.dias.map((x) => x.slice(8)))} ${a.mesLongo}${ano}`;
  if (a.dia === b.dia) return `${d(a)} ${a.mesLongo}${ano}`;
  return `${d(a)}–${d(b)} ${a.mesLongo}${ano}`;
}

/** Data das listas, sempre com ano: "09–10 janeiro 2027". */
export const dataLista = (t: Pick<Turma, "startDate" | "endDate" | "dias">) => dataLinha(t, "sempre-com-ano");

// ───────────────────────────── V12 · Turma como produto ─────────────────────────────

/** Turmas que têm página própria: qualquer turma com data válida (inclusive as já realizadas). */
export const turmasComPagina = (turmas: Turma[] = TURMAS) => turmas.filter((t) => diaDaTurma(t.startDate));
export const turmaPorId = (id: string, turmas: Turma[] = TURMAS) => turmasComPagina(turmas).find((t) => t.id === id) ?? null;
export const urlTurma = (t: Pick<Turma, "id">) => `${ROTA}/turmas/${t.id}`;
export const urlCurso = (c: Pick<Curso, "id">) => `${ROTA}/cursos/${c.id}`;
export const urlCidade = (c: Pick<Cidade, "id">) => `${ROTA}/cidades/${c.id}`;

/** Situação da turma num dia: antes, durante ou depois. */
export function situacao(t: Turma, hoje: string): "futura" | "andamento" | "realizada" {
  const dias = diasDaTurma(t);
  if (!dias.length) return "futura";
  if (hoje > dias[dias.length - 1]) return "realizada";
  return hoje >= dias[0] ? "andamento" : "futura";
}

/** Dias corridos entre `hoje` e o início ("AAAA-MM-DD", São Paulo). */
export function diasAte(t: Pick<Turma, "startDate">, hoje: string): number | null {
  const a = diaDaTurma(t.startDate);
  if (!a) return null;
  return Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${hoje}T12:00:00Z`)) / 86_400_000);
}

/** "Faltam 9 dias" · "Falta 1 dia" · "Começa hoje". Nada para turmas passadas: sem urgência artificial. */
export function textoFaltam(t: Turma, hoje: string): string | null {
  const s = situacao(t, hoje);
  if (s === "realizada") return null;
  if (s === "andamento") return "Acontecendo agora";
  const n = diasAte(t, hoje);
  if (n === null) return null;
  if (n === 0) return "Começa hoje";
  return n === 1 ? "Falta 1 dia" : `Faltam ${n} dias`;
}

/** Próxima turma do mesmo curso depois de `t` (para páginas de turmas já realizadas). */
export const proximaEdicao = (t: Turma, proximas: Turma[]) => proximas.find((x) => x.courseId === t.courseId && x.id !== t.id) ?? null;

// ───────────────────────────── Distâncias e alternativas ─────────────────────────────

/** Distância em km (haversine) entre duas cidades. */
export function distanciaKm(a: Pick<Cidade, "lat" | "lon">, b: Pick<Cidade, "lat" | "lon">) {
  const r = (g: number) => (g * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

export type Escolha = { cidade: string | null; curso: string | null };

/**
 * Sem turma na combinação procurada, o site mostra saídas em vez de um beco:
 * a cidade mais próxima com data para o mesmo curso, outro curso na mesma cidade e o pedido de aviso.
 */
export function alternativas(proximas: Turma[], e: Escolha) {
  const cidade = cidadePorNome(e.cidade);
  const doCurso = e.curso ? proximas.filter((t) => t.courseId === e.curso && t.city !== e.cidade) : [];
  let maisProxima: { turma: Turma; km: number | null } | null = null;
  for (const t of doCurso) {
    const c = cidadePorNome(t.city);
    const km = cidade && c ? distanciaKm(cidade, c) : null;
    if (!maisProxima || (km !== null && (maisProxima.km === null || km < maisProxima.km))) maisProxima = { turma: t, km };
  }
  const naCidade = e.cidade ? proximas.filter((t) => t.city === e.cidade && t.courseId !== e.curso) : [];
  return { maisProxima, naCidade };
}

// ───────────────────────────── V13 · Busca única ─────────────────────────────

/** Sem acento e em minúsculas: "Punção" e "puncao" são a mesma busca. */
export const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Como as pessoas chamam cada curso. Só sinônimos do próprio procedimento: "primeiros socorros"
 * leva ao curso pediátrico, não ao APH, para a busca nunca prometer o que o curso não é.
 */
export const SINONIMOS_CURSO: Record<string, string[]> = {
  "aph-sbv": ["aph", "sbv", "pre-hospitalar", "pre hospitalar", "suporte basico de vida", "rcp", "reanimacao", "parada cardiaca", "compressao"],
  "emergencias-clinicas": ["emergencia", "emergencias clinicas", "urgencia clinica"],
  "urgencia-neonatal-pediatrica": ["neonatal", "pediatrica", "pediatria", "recem-nascido", "bebe"],
  "puncao-coleta": ["puncao", "coleta", "venosa", "sangue", "acesso venoso", "flebotomia"],
  "sala-de-vacinas": ["vacina", "vacinas", "vacinacao", "imunizacao"],
  "primeiros-socorros-pediatricos": ["primeiros socorros", "socorros", "crianca", "escola"],
};
export const SINONIMOS_CIDADE: Record<string, string[]> = { "porto-alegre": ["poa"], "passo-fundo": ["pf"] };

const VAZIAS = new Set(["de", "da", "do", "das", "dos", "e", "em", "a", "o", "na", "no", "para", "curso", "cursos", "turma", "turmas", "rs"]);

export const termos = (busca: string) =>
  normalizar(busca)
    .split(/[^a-z0-9-]+/)
    .filter((t) => t.length > 1 && !VAZIAS.has(t));

const textoCurso = (c: Curso) => normalizar([c.titulo, c.curto, ...(SINONIMOS_CURSO[c.id] ?? [])].join(" "));
const textoCidade = (c: Cidade) => normalizar([c.nome, ...(SINONIMOS_CIDADE[c.id] ?? [])].join(" "));

export type ResultadoBusca = {
  termo: string;
  /** Turmas em que TODOS os termos aparecem (curso, cidade ou mês), em ordem cronológica. */
  turmas: Turma[];
  /** O curso e a cidade que a busca reconheceu, para oferecer saídas quando não há turma. */
  curso: Curso | null;
  cidade: Cidade | null;
};

/**
 * Um campo só para curso, cidade ou mês: "Porto Alegre", "punção", "aph passo fundo", "abril".
 * Toda a inteligência da antiga matriz continua aqui; a pessoa só vê a lista.
 */
export function buscarTurmas(proximas: Turma[], busca: string, cursos: Curso[] = CURSOS_PUBLICADOS, cidades: Cidade[] = CIDADES): ResultadoBusca {
  const ts = termos(busca);
  const termo = busca.trim();
  if (!ts.length) return { termo, turmas: proximas, curso: null, cidade: null };
  const texto = (t: Turma) => {
    const c = cursos.find((x) => x.id === t.courseId);
    const cid = cidades.find((x) => x.nome === t.city);
    return [c ? textoCurso(c) : "", cid ? textoCidade(cid) : normalizar(t.city ?? ""), normalizar(partes(t.startDate)?.mesLongo ?? "")].join(" ");
  };
  const turmas = proximas.filter((t) => {
    const x = texto(t);
    return ts.every((p) => x.includes(p));
  });
  const reconhece = (alvo: string) => ts.some((p) => alvo.includes(p));
  const cursosVistos = cursos.filter((c) => reconhece(textoCurso(c)));
  const cidadesVistas = cidades.filter((c) => reconhece(textoCidade(c)));
  return {
    termo,
    turmas,
    curso: cursosVistos.length === 1 ? cursosVistos[0] : null,
    cidade: cidadesVistas.length === 1 ? cidadesVistas[0] : null,
  };
}

// ───────────────────────────── V12 · Mensagens e calendário ─────────────────────────────

export const EXTRAS_MENSAGEM = [
  { id: "pagamento", rotulo: "Valor e formas de pagamento" },
  { id: "certificado", rotulo: "Certificação" },
  { id: "requisitos", rotulo: "Pré-requisitos" },
  { id: "vagas", rotulo: "Vagas disponíveis" },
  { id: "hospedagem", rotulo: "Hospedagem na cidade" },
] as const;

export type Extra = (typeof EXTRAS_MENSAGEM)[number]["id"];

/**
 * "A mensagem montada": consulta de inscrição com curso, cidade e data, mais as dúvidas marcadas.
 * Abrir o WhatsApp NÃO garante a vaga: a confirmação é da equipe.
 */
export function mensagemInscricao(t: Turma, extras: Extra[] = [], cursos: Curso[] = CURSOS): string {
  const quando = quandoFrase(t);
  const base = `Olá! Gostaria de consultar a inscrição na turma de ${tituloDe(t, cursos)}${t.city ? ` em ${t.city}` : ""}${quando ? `, ${quando}` : ""}.`;
  const itens = EXTRAS_MENSAGEM.filter((x) => extras.includes(x.id)).map((x) => x.rotulo.toLowerCase());
  return itens.length ? `${base} Também quero saber: ${juntar(itens)}.` : base;
}

export const mensagemAviso = (curso: string, cidade: string | null) =>
  `Olá! Quero ser avisado quando abrir turma de ${curso}${cidade ? ` em ${cidade}` : ""}.`;

const icsTexto = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const compacto = (d: string) => d.replace(/-/g, "");
const diaSeguinte = (d: string) => diaSP(new Date(Date.parse(`${d}T12:00:00Z`) + UM_DIA));

/**
 * Evento de calendário (.ics) só com dados confirmados: um evento de dia inteiro por dia de aula
 * (horário não informado), cidade como local até existir endereço, e o link da turma.
 */
export function icsDaTurma(t: Turma, url: string, cursos: Curso[] = CURSOS): string {
  const titulo = `${tituloDe(t, cursos)} · GETESP`;
  const onde = t.local ?? local(t);
  const desc = [t.horario ? `Horário: ${t.horario}.` : "Horário a confirmar com a GETESP.", `Detalhes: ${url}`].join("\n");
  const eventos = diasDaTurma(t).map((d) =>
    [
      "BEGIN:VEVENT",
      `UID:${t.id}-${compacto(d)}@getesp`,
      `DTSTAMP:${compacto(t.updatedAt.slice(0, 10))}T000000Z`,
      `DTSTART;VALUE=DATE:${compacto(d)}`,
      `DTEND;VALUE=DATE:${compacto(diaSeguinte(d))}`,
      `SUMMARY:${icsTexto(titulo)}`,
      ...(onde ? [`LOCATION:${icsTexto(onde)}`] : []),
      `DESCRIPTION:${icsTexto(desc)}`,
      `URL:${url}`,
      "END:VEVENT",
    ].join("\r\n"),
  );
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GETESP//Turmas//PT", "CALSCALE:GREGORIAN", ...eventos, "END:VCALENDAR", ""].join("\r\n");
}
