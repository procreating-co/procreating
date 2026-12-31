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

export type Escolha = { cidade: string | null; curso: string | null };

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

/**
 * Opções contextuais: cidades com turma do curso escolhido; cursos com contagem de turmas na cidade
 * escolhida. Nada é apresentado como disponível sem turma real.
 */
export function opcoesExplorador(proximas: Turma[], e: Escolha, cursos: Curso[] = CURSOS_PUBLICADOS) {
  const cidades = cidadesDaAgenda(proximas.filter((t) => !e.curso || t.courseId === e.curso));
  const lista = cursos.map((c) => ({
    curso: c,
    turmas: proximas.filter((t) => t.courseId === c.id && (!e.cidade || t.city === e.cidade)).length,
  }));
  // Com turma primeiro (ordem da agenda), depois os demais na ordem do catálogo.
  const comTurma = lista.filter((x) => x.turmas > 0).sort((x, y) => proximas.findIndex((t) => t.courseId === x.curso.id) - proximas.findIndex((t) => t.courseId === y.curso.id));
  return { cidades, cursos: [...comTurma, ...lista.filter((x) => x.turmas === 0)] };
}

/**
 * Nova escolha sem combinação impossível. Regra previsível: o campo que a pessoa acabou de mudar vence;
 * o outro volta para "todos" se deixar de ter turma.
 */
export function escolher(proximas: Turma[], atual: Escolha, mudanca: Partial<Escolha>): Escolha {
  const nova = { ...atual, ...mudanca };
  const existe = (c: string | null, k: string | null) => proximas.some((t) => (!c || t.city === c) && (!k || t.courseId === k));
  if (existe(nova.cidade, nova.curso)) return nova;
  if ("curso" in mudanca) return { cidade: null, curso: nova.curso };
  return { cidade: nova.cidade, curso: null };
}

/** Resultado: sem escolha, as 3 próximas turmas; com escolha, todas as compatíveis. */
export function resultadoExplorador(proximas: Turma[], e: Escolha, resumo = 3) {
  const filtradas = proximas.filter((t) => (!e.cidade || t.city === e.cidade) && (!e.curso || t.courseId === e.curso));
  return { turmas: e.cidade || e.curso ? filtradas : filtradas.slice(0, resumo), total: filtradas.length };
}
