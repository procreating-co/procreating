/**
 * Lógica pura do cronograma: classificação, ordenação e textos das turmas.
 * A ordem NUNCA vem da posição no array: é calculada pela data, no fuso de São Paulo.
 */
import { CURSOS, CURSOS_PUBLICADOS, INSTITUICAO, type Curso, type StatusTurma, type Turma } from "./dados";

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

/** "14 de março de 2027" ou "14 a 16 de março de 2027" ou "30 de março a 2 de abril de 2027". */
export function periodo(t: Pick<Turma, "startDate" | "endDate">): string | null {
  const a = partes(t.startDate);
  if (!a) return null;
  const b = partes(t.endDate);
  const dia = (p: DataPartes) => String(Number(p.dia));
  if (!b || (a.dia === b.dia && a.mes === b.mes && a.ano === b.ano)) return `${dia(a)} de ${a.mesLongo} de ${a.ano}`;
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
  confirmed: "Confirmado",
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
  const rotulo = confirmada ? "Ver informações" : "Consultar próxima turma";
  if (t?.contactUrl) return { rotulo, href: t.contactUrl };
  const wa = linkWhatsapp(mensagemConsulta(t?.title ?? curso.titulo, confirmada && t ? periodo(t) : null), whatsapp);
  return wa ? { rotulo, href: wa } : null;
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
  return erros;
}
