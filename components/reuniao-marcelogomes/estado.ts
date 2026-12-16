import { z } from "zod";
import { addDaysISO, diffDaysISO } from "../../lib/date";
import {
  ALTERNATIVA_CAPTACAO, BLOCOS, CHECKLISTS, ETAPAS, LIMITE_CAPTACAO, PERGUNTAS, PROVAS_SOLICITADAS, RECESSO, RESPONSABILIDADES,
  TOTAL_REFERENCIAS, VIDEOS, type ChecklistId, type EtapaId, type GrupoPerguntas, type ModuloId,
} from "./conteudo";

/**
 * Modelo dos dados registrados: um mapa `chave → valor`, gravado linha a linha no banco. Este arquivo é
 * a fonte única das chaves válidas e do formato de cada valor (usado no navegador E na API), e calcula
 * todos os indicadores. Ausência de chave = nada registrado; nunca é tratada como decisão aprovada.
 */
export type Registros = Record<string, unknown>;

type Opcoes = Record<string, string>;
export const STATUS_VIDEO = {
  a_definir: "A definir", planejamento: "Em planejamento", roteirizacao: "Em roteirização", aguardando: "Aguardando aprovação",
  aprovado: "Aprovado", captado: "Captado", edicao: "Em edição", finalizado: "Finalizado",
} satisfies Opcoes;
export const STATUS_TAREFA = { pendente: "Pendente", andamento: "Em andamento", concluido: "Concluído", bloqueado: "Bloqueado" } satisfies Opcoes;
export const STATUS_CAPTACAO = { a_definir: "A definir", agendada: "Agendada", confirmada: "Confirmada", realizada: "Realizada", reagendar: "Reagendar" } satisfies Opcoes;
export const STATUS_DECISAO = { aberta: "Em aberto", validacao: "Aguardando validação", aprovada: "Aprovada" } satisfies Opcoes;
export const STATUS_PROVA = { nao_solicitado: "Não solicitado", solicitado: "Solicitado", recebido: "Recebido", nao_aplica: "Não se aplica" } satisfies Opcoes;
export const PUBLICOS = {
  a_definir: "A definir", estudantes: "Estudantes", tecnicos: "Técnicos", enfermeiros: "Enfermeiros",
  outros: "Outros profissionais de saúde", empresas: "Empresas e instituições",
} satisfies Opcoes;
export const RESPONSAVEIS = { a_definir: "A definir", marcelo: "Marcelo", procreating: "Procreating", ambos: "Marcelo e Procreating" } satisfies Opcoes;

/** Vídeos "aprovados" incluem os que já avançaram para captação, edição ou finalização. */
const VIDEO_APROVADO = new Set(["aprovado", "captado", "edicao", "finalizado"]);

export const DATA_MIN = "2026-12-01";
export const DATA_MAX = "2027-12-31";
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => d >= DATA_MIN && d <= DATA_MAX && dataReal(d));
const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const texto = (max: number) => z.string().min(1).max(max);
const opcao = (o: Opcoes) => z.string().refine((v) => Object.hasOwn(o, v));
const url = z.string().max(500).refine((v) => {
  try {
    return ["http:", "https:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
});

function dataReal(d: string) {
  const t = Date.parse(`${d}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d;
}

const pendencia = z.object({
  descricao: z.string().max(160),
  responsavel: z.string().max(80),
  limite: data.nullable(),
  status: opcao(STATUS_TAREFA),
  ordem: z.number().int().nonnegative(),
}).strict();
export type Pendencia = z.infer<typeof pendencia>;
const CHAVE_PENDENCIA = /^pend\.[a-z0-9-]{8,40}$/;

export const chavePergunta = (g: GrupoPerguntas, id: string) => `q.${g}.${id}`;
export const chaveCheck = (c: ChecklistId, id: string) => `chk.${c}.${id}`;
export const chaveBloco = (id: string) => `bloco.${id}`;

const marcado = z.literal(true); // desmarcar = null = apaga o registro
const ESQUEMAS = new Map<string, z.ZodTypeAny>();
for (const b of BLOCOS) ESQUEMAS.set(chaveBloco(b.id), marcado);
for (const [g, lista] of Object.entries(PERGUNTAS)) for (const p of lista) ESQUEMAS.set(chavePergunta(g as GrupoPerguntas, p.id), z.enum(["discutida", "pendente"]));
for (const [c, lista] of Object.entries(CHECKLISTS)) for (const i of lista) ESQUEMAS.set(chaveCheck(c as ChecklistId, i.id), marcado);
for (let n = 1; n <= TOTAL_REFERENCIAS; n += 1) ESQUEMAS.set(`ref.${n}.nome`, texto(80)).set(`ref.${n}.url`, url);
for (const v of VIDEOS) ESQUEMAS.set(`video.${v.id}.status`, opcao(STATUS_VIDEO)).set(`video.${v.id}.conceito`, z.enum(["confirmado", "revisar"]));
for (const e of ETAPAS) {
  ESQUEMAS.set(`crono.${e.id}.inicio`, data).set(`crono.${e.id}.fim`, data).set(`crono.${e.id}.hora`, hora)
    .set(`crono.${e.id}.responsavel`, texto(80)).set(`crono.${e.id}.status`, opcao(STATUS_TAREFA));
}
for (const p of PROVAS_SOLICITADAS) ESQUEMAS.set(`prova.${p.id}`, opcao(STATUS_PROVA));
for (const r of RESPONSABILIDADES) ESQUEMAS.set(`resp.${r.id}`, opcao(RESPONSAVEIS));
ESQUEMAS.set("mapa.url", url)
  .set("capt.data", data).set("capt.inicio", hora).set("capt.termino", hora).set("capt.local", texto(200)).set("capt.organizador", texto(80)).set("capt.status", opcao(STATUS_CAPTACAO))
  .set("dec.publico", opcao(PUBLICOS)).set("dec.oferta", texto(120)).set("dec.prioridade", opcao(STATUS_DECISAO))
  .set("dec.mensagem", texto(240)).set("dec.posicionamento", opcao(STATUS_DECISAO))
  .set("dec.aprovacao-roteiros", data).set("dec.aprovacao-videos", data);

export const CHAVES = [...ESQUEMAS.keys()];

export function valorValido(chave: string, valor: unknown): boolean {
  const esquema = ESQUEMAS.get(chave) ?? (CHAVE_PENDENCIA.test(chave) ? pendencia : null);
  return esquema !== null && (valor === null || esquema.safeParse(valor).success);
}

export function validarLote(itens: unknown): { ok: true; itens: Registros } | { ok: false; invalidas: string[] } {
  if (typeof itens !== "object" || itens === null || Array.isArray(itens)) return { ok: false, invalidas: [] };
  const entradas = Object.entries(itens);
  if (entradas.length === 0 || entradas.length > 300) return { ok: false, invalidas: [] };
  const invalidas = entradas.filter(([k, v]) => !valorValido(k, v)).map(([k]) => k);
  return invalidas.length ? { ok: false, invalidas } : { ok: true, itens: itens as Registros };
}

// ── Leitura ────────────────────────────────────────────────────────────────────────────────────

export const textoDe = (e: Registros, chave: string, padrao = ""): string => (typeof e[chave] === "string" ? (e[chave] as string) : padrao);

export type Contagem = { feitos: number; total: number };
const contar = (e: Registros, chaves: string[], feito: (v: unknown) => boolean = (v) => v === true): Contagem => ({
  feitos: chaves.filter((c) => feito(e[c])).length,
  total: chaves.length,
});
const somar = (...cs: Contagem[]): Contagem => cs.reduce((a, c) => ({ feitos: a.feitos + c.feitos, total: a.total + c.total }), { feitos: 0, total: 0 });

export const contarPerguntas = (e: Registros, g: GrupoPerguntas) => contar(e, PERGUNTAS[g].map((p) => chavePergunta(g, p.id)), (v) => v === "discutida");
export const contarChecklist = (e: Registros, c: ChecklistId) => contar(e, CHECKLISTS[c].map((i) => chaveCheck(c, i.id)));
export const contarBlocos = (e: Registros) => contar(e, BLOCOS.map((b) => chaveBloco(b.id)));
export const contarVideos = (e: Registros) => contar(e, VIDEOS.map((v) => `video.${v.id}.status`), (v) => VIDEO_APROVADO.has(v as string));
export const contarEtapas = (e: Registros) => contar(e, ETAPAS.map((x) => `crono.${x.id}.status`), (v) => v === "concluido");

/** Contagem exibida no menu. Módulos sem itens verificáveis devolvem `null`. */
export function contarModulo(e: Registros, m: ModuloId): Contagem | null {
  switch (m) {
    case "conducao": return contarBlocos(e);
    case "posicionamento": case "publicos": case "produtos": return contarPerguntas(e, m);
    case "comunicacao": return somar(contarPerguntas(e, m), contarChecklist(e, m));
    case "mercado": case "mapa": case "captacao": return contarChecklist(e, m);
    case "videos": return contarVideos(e);
    case "distribuicao": return contarChecklist(e, "vitrine");
    case "cronograma": return contarEtapas(e);
    case "checklist": return contarChecklist(e, "final");
    default: return null;
  }
}

export function indicadores(e: Registros) {
  const perguntas = somar(...(Object.keys(PERGUNTAS) as GrupoPerguntas[]).map((g) => contarPerguntas(e, g)));
  const checklists = somar(...(Object.keys(CHECKLISTS) as ChecklistId[]).map((c) => contarChecklist(e, c)));
  const etapas = contarEtapas(e);
  const geral = somar(contarBlocos(e), perguntas, checklists, etapas);
  return {
    perguntas, etapas, geral,
    final: contarChecklist(e, "final"),
    videos: contarVideos(e),
    // Para baixo: 100% só aparece quando tudo estiver de fato concluído.
    percentual: Math.floor((geral.feitos / geral.total) * 100),
    captacao: STATUS_CAPTACAO[textoDe(e, "capt.status", "a_definir") as keyof typeof STATUS_CAPTACAO],
    entrega: etapa(e, "entrega").fim,
  };
}

export function listarPendencias(e: Registros): (Pendencia & { chave: string })[] {
  return Object.entries(e)
    .filter(([k]) => CHAVE_PENDENCIA.test(k))
    .map(([chave, v]) => ({ chave, ...(v as Pendencia) }))
    .sort((a, b) => a.ordem - b.ordem || a.chave.localeCompare(b.chave));
}

// ── Cronograma (datas-calendário "YYYY-MM-DD": comparação de string já é cronológica) ────────────

export type StatusTarefa = keyof typeof STATUS_TAREFA;

export function etapa(e: Registros, id: EtapaId) {
  const base = ETAPAS.find((x) => x.id === id)!;
  return {
    id, nome: base.nome,
    inicio: textoDe(e, `crono.${id}.inicio`, base.inicio),
    fim: textoDe(e, `crono.${id}.fim`, base.fim),
    hora: textoDe(e, `crono.${id}.hora`),
    responsavel: textoDe(e, `crono.${id}.responsavel`),
    status: textoDe(e, `crono.${id}.status`, "pendente") as StatusTarefa,
  };
}

export const noRecesso = (inicio: string, fim = inicio) => inicio <= RECESSO.fim && fim >= RECESSO.inicio;
/** Atrasada só a partir do dia SEGUINTE ao prazo, no calendário de Brasília (`hoje` = `todayISO()`). */
export const atrasada = (fim: string, status: StatusTarefa, hoje: string) => status !== "concluido" && fim < hoje;

export function faixaDias(de: string, ate: string, max = 120): string[] {
  const dias: string[] = [];
  for (let d = de; d <= ate && dias.length < max; d = addDaysISO(d, 1)) dias.push(d);
  return dias;
}

export const diasAte = (alvo: string, hoje: string) => (alvo < hoje ? -1 : 1) * diffDaysISO(hoje, alvo);

/** Situação da captação em relação ao recesso e ao plano alternativo. */
export function avisoCaptacao(e: Registros, hoje: string): string | null {
  if (textoDe(e, "capt.status") === "realizada" || etapa(e, "captacao").status === "concluido") return null;
  const d = textoDe(e, "capt.data");
  if (d && noRecesso(d)) return "A data de gravação cai no recesso da Procreating (23/12 a 04/01). Escolha até 22/12 ou a partir de 05/01.";
  if (d && d < hoje) return "A data de gravação já passou e a captação não foi registrada como realizada.";
  if (ALTERNATIVA_CAPTACAO.includes(d)) return "Plano alternativo: gravar em 05 ou 06/01 comprime o prazo de edição, aprovação e ajustes. A entrega não muda sem decisão expressa.";
  if (d > ALTERNATIVA_CAPTACAO[1]) return "Gravação depois de 06/01: fora do plano alternativo. Reveja edição, aprovação e a data de entrega com o cliente.";
  if (!d && hoje > LIMITE_CAPTACAO) return "A janela preferencial encerrou em 22/12 sem data definida. Considere 05 ou 06/01, ciente de que isso comprime edição, aprovação e ajustes.";
  return null;
}
