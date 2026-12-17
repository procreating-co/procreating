import { CHECKLISTS, ETAPAS, RAMOS, RECESSO, ROTEIRO_CAPTACAO, VIDEOS } from "../../components/reuniao-marcelogomes/conteudo";
import { PUBLICOS, STATUS_CAPTACAO, STATUS_TAREFA, STATUS_VIDEO, chaveCheck, etapa, textoDe, type Leitura, type Registros } from "../../components/reuniao-marcelogomes/estado";
import { ETAPAS_PORTAL, type EtapaPortalId, type LeituraCliente, type Vista } from "../../components/reuniao-marcelogomes/portal";

/**
 * Monta, NO SERVIDOR, o que o cliente vê de cada etapa liberada. Etapa bloqueada não gera nada: nem
 * conteúdo nem indício chega ao navegador. Os registros já vêm filtrados pelo banco (`reuniao_ler`);
 * aqui se escolhe como apresentá-los.
 */
const data = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const curta = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const rotulo = (o: Record<string, string>, v: string) => o[v] ?? "A definir";

const videos = (e: Registros, campo: "roteiro" | "previa") =>
  (["Autoridade", "Aquisição"] as const).map((g) => ({
    titulo: g,
    linhas: VIDEOS.filter((v) => v.grupo === g).map((v) => {
      const url = textoDe(e, `video.${v.id}.${campo}`);
      return {
        rotulo: v.id, titulo: v.titulo, texto: `${v.conceito} ${v.objetivo}`, lado: rotulo(STATUS_VIDEO, textoDe(e, `video.${v.id}.status`, "a_definir")),
        ...(url ? { link: { url, texto: campo === "roteiro" ? "Abrir roteiro" : "Assistir à prévia" } } : {}),
      };
    }),
  }));
const aprovarVideos = (e: Registros, campo: "roteiro" | "previa") =>
  VIDEOS.map((v) => ({ item: v.id, titulo: `${v.id} · ${v.titulo}`, ...(textoDe(e, `video.${v.id}.${campo}`) ? { link: textoDe(e, `video.${v.id}.${campo}`) } : {}) }));
const vitrine = (e: Registros) => ({
  titulo: "Vitrine digital",
  linhas: CHECKLISTS.vitrine.slice(0, 8).map((i) => ({ rotulo: "", titulo: i.texto, feito: e[chaveCheck("vitrine", i.id)] === true })),
});

const VISTAS: Record<Exclude<EtapaPortalId, "diagnostico">, (e: Registros) => Vista> = {
  planejamento: (e) => {
    const mapa = textoDe(e, "mapa.url");
    return {
      blocos: [
        {
          titulo: "Posicionamento",
          linhas: [
            { rotulo: "", titulo: "Mensagem central", texto: textoDe(e, "dec.mensagem", "Em definição pela equipe.") },
            { rotulo: "", titulo: "Público prioritário", texto: textoDe(e, "dec.publico") ? rotulo(PUBLICOS, textoDe(e, "dec.publico")) : "Em definição pela equipe." },
            { rotulo: "", titulo: "Curso ou oferta prioritária", texto: textoDe(e, "dec.oferta", "Em definição pela equipe.") },
          ],
        },
        {
          titulo: "Mapa mental",
          linhas: [
            ...(mapa ? [{ rotulo: "", titulo: "Mapa mental estratégico", link: { url: mapa, texto: "Abrir mapa" } }] : []),
            ...RAMOS.map((r) => ({ rotulo: "", titulo: r.nome, texto: r.topicos.join(" · ") })),
          ],
        },
      ],
      aprovar: [{ item: "planejamento", titulo: "Posicionamento e mapa mental", ...(mapa ? { link: mapa } : {}) }],
    };
  },
  roteiros: (e) => ({ blocos: videos(e, "roteiro"), aprovar: [] }),
  validacao: (e) => ({ blocos: videos(e, "roteiro"), aprovar: aprovarVideos(e, "roteiro") }),
  producao: (e) => {
    const [dia, ini, fim] = [textoDe(e, "capt.data"), textoDe(e, "capt.inicio"), textoDe(e, "capt.termino")];
    return {
      blocos: [
        {
          titulo: "Agenda da gravação",
          linhas: [
            { rotulo: "", titulo: "Data", lado: dia ? data(dia) : "A definir" },
            { rotulo: "", titulo: "Horário", lado: ini ? (fim ? `${ini} às ${fim}` : ini) : "A definir" },
            { rotulo: "", titulo: "Local", lado: textoDe(e, "capt.local", "A definir") },
            { rotulo: "", titulo: "Situação", lado: rotulo(STATUS_CAPTACAO, textoDe(e, "capt.status", "a_definir")) },
          ],
        },
        { titulo: "Quatro horas presenciais", linhas: ROTEIRO_CAPTACAO.map((r) => ({ rotulo: "", titulo: r.texto, lado: `${r.de} a ${r.ate} min` })) },
      ],
      aprovar: [],
    };
  },
  pos: (e) => ({ blocos: videos(e, "previa"), aprovar: aprovarVideos(e, "previa") }),
  digital: (e) => ({
    blocos: [
      vitrine(e),
      { titulo: "Acessos", texto: "Quando for preciso autorizar a equipe, use os mecanismos oficiais da Meta (acesso de parceiro no Meta Business Suite). Nunca envie senhas ou códigos de recuperação.", linhas: [] },
    ],
    aprovar: [{ item: "digital", titulo: "Perfis GETESP e Marcelo Gomes" }],
  }),
  entrega: (e) => ({
    blocos: [
      { titulo: "Seis vídeos", linhas: VIDEOS.map((v) => { const s = textoDe(e, `video.${v.id}.status`, "a_definir"); return { rotulo: v.id, titulo: v.titulo, lado: rotulo(STATUS_VIDEO, s), feito: s === "finalizado" }; }) },
      vitrine(e),
    ],
    aprovar: [],
  }),
  cronograma: (e) => {
    const linhas = ETAPAS.map((x) => {
      const t = etapa(e, x.id);
      return { ini: t.inicio, rotulo: t.inicio === t.fim ? curta(t.fim) : `${curta(t.inicio)} a ${curta(t.fim)}`, titulo: t.nome, lado: STATUS_TAREFA[t.status], feito: t.status === "concluido", ...(t.hora ? { texto: `Às ${t.hora}` } : {}) };
    });
    const recesso = { ini: RECESSO.inicio, rotulo: `${curta(RECESSO.inicio)} a ${curta(RECESSO.fim)}`, titulo: "Recesso da Procreating", lado: "" };
    const antes = linhas.filter((l) => l.ini < RECESSO.inicio);
    const depois = linhas.filter((l) => l.ini >= RECESSO.inicio);
    return { blocos: [{ titulo: "Datas das etapas", linhas: [...antes, recesso, ...depois].map(({ ini: _ini, ...l }) => l) }], aprovar: [] };
  },
};

export function leituraDoCliente(l: Leitura): LeituraCliente {
  const vistas: LeituraCliente["vistas"] = {};
  for (const { id } of ETAPAS_PORTAL) if (id !== "diagnostico" && l.etapas[id]?.acesso !== "bloqueada") vistas[id] = VISTAS[id](l.estado);
  return { perfil: "cliente", respostas: l.respostas, etapas: l.etapas, aprovacoes: l.aprovacoes, vistas, entrega: etapa(l.estado, "entrega").fim };
}

/** Itens que cada etapa aceita para aprovação (conferido na API; o banco confere a liberação). */
export const itemAprovavel = (etapaId: string, item: string) =>
  etapaId !== "diagnostico" && Object.hasOwn(VISTAS, etapaId) && VISTAS[etapaId as keyof typeof VISTAS]({}).aprovar.some((a) => a.item === item);
