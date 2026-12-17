import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { emMarkdown, emTexto, montarDiagnostico } from "../../lib/reuniao-estrategica/exportar";
import { emPDF } from "../../lib/reuniao-estrategica/pdf";
import { itemAprovavel, leituraDoCliente } from "../../lib/reuniao-estrategica/vista-cliente";
import type { Leitura } from "./estado";
import {
  ETAPAS_PORTAL, PERGUNTAS_IDS, SECOES, contarDiagnostico, contarSecao, etapaAtual, primeiraPendente, progressoProjeto, ultimaDecisao,
  type AcessoEtapa, type EtapaPortalId, type Etapas, type LeituraCliente, type StatusEtapa,
} from "./portal";
import { ESPERA_DIGITACAO_MS, FilaRespostas, type ItemEnvio, type RetornoEnvio } from "./respostas";

const etapas = (m: Partial<Record<EtapaPortalId, { status?: StatusEtapa; acesso?: AcessoEtapa }>> = {}) =>
  Object.fromEntries(ETAPAS_PORTAL.map((e) => [e.id, { status: e.id === "diagnostico" ? "disponivel" : "bloqueada", acesso: e.id === "diagnostico" ? "visualizacao" : "bloqueada", liberada_em: null, em: 0, ...m[e.id] }])) as Etapas;
const resp = (texto: string, versao = 1, em = 1) => ({ texto, versao, em });

describe("diagnóstico", () => {
  it("seis seções com as 24 perguntas aprovadas, sem repetir identificador", () => {
    expect(SECOES).toHaveLength(6);
    expect(new Set(PERGUNTAS_IDS).size).toBe(PERGUNTAS_IDS.length);
    const originais = ["posicionamento", "publicos", "produtos", "comunicacao"].flatMap((g) => [1, 2, 3, 4, 5, 6].map((n) => `${g}.0${n}`));
    for (const id of originais) expect(PERGUNTAS_IDS).toContain(id);
    for (const id of PERGUNTAS_IDS) expect(id).toMatch(/^[a-z0-9.-]{1,60}$/);
  });
  it("vazio e só espaços não contam como resposta", () => {
    const r = { "posicionamento.01": resp("Mais alunos"), "objetivos.indispensavel": resp(" \n\t ") };
    expect(contarSecao(r, SECOES[0])).toEqual({ feitos: 1, total: 2 });
    expect(contarDiagnostico(r).feitos).toBe(1);
    expect(primeiraPendente(r)).toBe("objetivos.indispensavel");
  });
  it("progresso só avança com resposta ou etapa concluída pela equipe", () => {
    expect(progressoProjeto(etapas(), {}).percentual).toBe(0);
    const todas = Object.fromEntries(PERGUNTAS_IDS.map((id) => [id, resp("x")]));
    expect(progressoProjeto(etapas(), todas)).toMatchObject({ percentual: 12, concluidas: 0 });
    const tudo = Object.fromEntries(ETAPAS_PORTAL.map((e) => [e.id, { status: "concluida" as const }]));
    expect(progressoProjeto(etapas(tudo), {}).percentual).toBe(100);
    expect(etapaAtual(etapas(tudo))).toBeNull();
    expect(etapaAtual(etapas({ diagnostico: { status: "concluida" } }))?.id).toBe("planejamento");
  });
  it("vale a última decisão", () => {
    const a = (decisao: "aprovado" | "ajustes", em: number) => ({ etapa: "validacao", item: "A01", decisao, comentario: "", em });
    expect(ultimaDecisao([a("ajustes", 1), a("aprovado", 2)], "validacao", "A01")?.decisao).toBe("aprovado");
    expect(ultimaDecisao([a("aprovado", 1)], "pos", "A01")).toBeNull();
  });
});

describe("o que chega ao navegador do cliente", () => {
  const base = (e: Etapas, estado = {}): Leitura => ({ perfil: "cliente", estado, atualizado: { "chk.mapa.fatos": 1 }, respostas: {}, etapas: e, aprovacoes: [] });
  it("bloqueado: nenhum conteúdo de etapa, nem registros internos", () => {
    const l = leituraDoCliente(base(etapas(), { "video.A01.status": "aprovado", "chk.mapa.fatos": true }));
    expect(l.vistas).toEqual({});
    expect(l).not.toHaveProperty("estado");
    expect(JSON.stringify(l)).not.toMatch(/origem da GETESP|chk\.|A01/);
    expect(l.entrega).toBe("2027-01-14");
  });
  it("liberada uma etapa, só ela aparece", () => {
    const l = leituraDoCliente(base(etapas({ validacao: { acesso: "aprovacao", status: "aguardando_cliente" } }), { "video.A01.roteiro": "https://x.com/r" }));
    expect(Object.keys(l.vistas)).toEqual(["validacao"]);
    expect(l.vistas.validacao!.aprovar).toHaveLength(6);
    expect(l.vistas.validacao!.aprovar[0].link).toBe("https://x.com/r");
  });
  it("todas as etapas montam a vista; cronograma inclui o recesso na posição certa", () => {
    const l = leituraDoCliente(base(etapas(Object.fromEntries(ETAPAS_PORTAL.map((e) => [e.id, { acesso: "visualizacao" as const }])))));
    expect(Object.keys(l.vistas)).toHaveLength(8);
    const titulos = l.vistas.cronograma!.blocos[0].linhas.map((x) => x.titulo);
    expect(titulos).toHaveLength(10);
    expect(titulos[4]).toBe("Recesso da Procreating");
  });
  it("itens aprováveis", () => {
    expect([itemAprovavel("validacao", "A01"), itemAprovavel("validacao", "Z9"), itemAprovavel("producao", "A01"), itemAprovavel("diagnostico", "A01"), itemAprovavel("toString", "x")]).toEqual([true, false, false, false, false]);
  });
});

describe("exportação", () => {
  const original = "Primeira linha: ação, coração & <b>não é HTML</b>.\n\n  Recuo mantido — “aspas” e 100% #título\n* item → R$ 1.500,00 \u{1F680}";
  const r = { "posicionamento.01": resp(original), "objetivos.indispensavel": resp("  "), "execucao.materiais": resp("palavra".repeat(900)) };
  const d = montarDiagnostico(r, "2026-12-16");
  it.each([["md", emMarkdown(d)], ["txt", emTexto(d)]])("%s: íntegra, em ordem e sinalizando o que falta", (_f, s) => {
    expect(s).toContain(original);
    expect(s).toContain("palavra".repeat(900));
    expect(s).toContain("16/12/2026");
    expect(s).toContain("2 de 30 perguntas respondidas");
    expect(s.split("Pergunta ainda não respondida.")).toHaveLength(29);
    const pos = SECOES.map((x, k) => s.toLowerCase().indexOf(`0${k + 1} — ${x.titulo.toLowerCase()}`));
    expect(pos.every((p, k) => p > (pos[k - 1] ?? 0))).toBe(true);
    for (const p of SECOES.flatMap((x) => x.perguntas)) expect(s).toContain(p.texto);
  });
  it("pdf: gera com acentos, emojis e textos enormes", async () => {
    const bytes = await emPDF(d);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(7);
  });
});

describe("fila de respostas", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const P = "posicionamento.01";
  /** Banco simulado com a mesma regra de versões de `portal_responder`. */
  const banco = () => {
    const linhas: Record<string, { texto: string; versao: number; origem: string; seq: number }> = {};
    const s = { linhas, modo: "ok" as "ok" | "offline" | "erro" | "expirada" | "encerrado", envios: [] as ItemEnvio[][], etapas: etapas() };
    const enviar = async (itens: ItemEnvio[]): Promise<RetornoEnvio> => {
      s.envios.push(itens);
      if (s.modo !== "ok") return { situacao: s.modo };
      const saida: Extract<RetornoEnvio, { situacao: "ok" }>["itens"] = {};
      for (const i of itens) {
        const v = linhas[i.id];
        if (!v) linhas[i.id] = { texto: i.texto, versao: 1, origem: i.origem, seq: i.seq };
        else if (v.texto === i.texto || (v.origem === i.origem && i.seq <= v.seq)) void 0;
        else if (v.versao === i.base || v.origem === i.origem) linhas[i.id] = { texto: i.texto, versao: v.versao + 1, origem: i.origem, seq: i.seq };
        else {
          saida[i.id] = { situacao: "conflito", texto: v.texto, versao: v.versao, em: 1 };
          continue;
        }
        saida[i.id] = { situacao: "ok", versao: linhas[i.id].versao, em: 1 };
      }
      return { situacao: "ok", itens: saida };
    };
    const ler = (): LeituraCliente => ({ perfil: "cliente", respostas: Object.fromEntries(Object.entries(linhas).map(([k, v]) => [k, resp(v.texto, v.versao)])), etapas: s.etapas, aprovacoes: [], vistas: {}, entrega: "2027-01-14" });
    return Object.assign(s, { enviar, ler, buscar: async () => ler() });
  };
  const armazem = () => {
    const m = new Map<string, string>();
    return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), chaves: () => [...m.keys()] };
  };
  const passar = (ms = ESPERA_DIGITACAO_MS + 50) => vi.advanceTimersByTimeAsync(ms);

  it("espera a pausa, envia uma vez e só então diz salvo", async () => {
    const b = banco();
    const a = armazem();
    const f = new FilaRespostas(b.ler(), b, a);
    for (const t of ["O", "Ol", "Olá"]) {
      f.definir(P, t);
      await passar(100);
    }
    expect(f.ler().situacao).toBe("salvando");
    expect(b.envios).toHaveLength(0);
    expect([...a.m.values()][0]).toContain("Olá"); // já protegida no aparelho
    await passar();
    expect(b.envios).toHaveLength(1);
    expect(b.linhas[P].texto).toBe("Olá");
    expect(f.ler()).toMatchObject({ situacao: "salvo" });
    expect(a.m.size).toBe(0);
  });
  it("sem conexão: continua escrevendo, não diz salvo, e sincroniza na volta", async () => {
    const b = banco();
    const a = armazem();
    const f = new FilaRespostas(b.ler(), b, a);
    b.modo = "offline";
    f.definir(P, "Parte 1");
    await passar();
    expect(f.ler().situacao).toBe("offline");
    f.definir(P, "Parte 1 e 2");
    expect(f.ler().situacao).toBe("offline");
    expect(f.ler().textos[P].texto).toBe("Parte 1 e 2");
    b.modo = "ok";
    f.enviarAgora();
    await passar(10);
    expect(b.linhas[P].texto).toBe("Parte 1 e 2");
    expect(f.ler().situacao).toBe("salvo");
  });
  it("página fechada sem internet: recupera ao reabrir", async () => {
    const b = banco();
    const a = armazem();
    b.modo = "offline";
    new FilaRespostas(b.ler(), b, a).definir(P, "Escrito no metrô");
    const g = new FilaRespostas(b.ler(), b, a);
    b.modo = "ok";
    g.restaurar();
    expect(g.ler().textos[P].texto).toBe("Escrito no metrô");
    await passar(2_100);
    expect(b.linhas[P].texto).toBe("Escrito no metrô");
    expect(a.m.size).toBe(0);
  });
  it("envio da despedida que chegou não vira conflito com a própria aba", async () => {
    const b = banco();
    const a = armazem();
    const f = new FilaRespostas(b.ler(), b, a);
    const antes = b.ler();
    f.definir(P, "Texto A");
    const guardada = new Map(a.m);
    f.despedir();
    await passar(10);
    expect(b.linhas[P].versao).toBe(1);
    // a aba morreu antes da confirmação, com uma letra a mais já guardada
    const [k, v] = [...guardada][0];
    a.m.clear();
    a.m.set(k, v.replace("Texto A", "Texto AB").replace(/"seq":(\d+)/, (_x, n) => `"seq":${Number(n) + 5}`));
    const g = new FilaRespostas(antes, b, a);
    g.restaurar();
    await passar(10);
    expect(b.linhas[P].texto).toBe("Texto AB");
    expect(g.ler().conflitos).toEqual({});
  });
  it("dois aparelhos: não sobrescreve, mostra as duas versões e respeita a escolha", async () => {
    const b = banco();
    const celular = new FilaRespostas(b.ler(), b);
    const computador = new FilaRespostas(b.ler(), b);
    celular.definir(P, "Do celular");
    await passar();
    computador.definir(P, "Do computador");
    await passar();
    expect(b.linhas[P].texto).toBe("Do celular");
    expect(computador.ler()).toMatchObject({ situacao: "conflito", conflitos: { [P]: { texto: "Do celular" } } });
    expect(computador.ler().textos[P].texto).toBe("Do computador");
    computador.resolver(P, "esta");
    await passar();
    expect(b.linhas[P]).toMatchObject({ texto: "Do computador", versao: 2 });
    expect(computador.ler().situacao).toBe("salvo");
    celular.definir(P, "Do celular, de novo");
    await passar();
    celular.resolver(P, "outra");
    await passar();
    expect(celular.ler().textos[P].texto).toBe("Do computador");
    expect(b.linhas[P].texto).toBe("Do computador");
    expect(celular.temPendencias()).toBe(false);
  });
  it("outro aparelho atualiza a tela quando não há nada pendente", async () => {
    const b = banco();
    const a = new FilaRespostas(b.ler(), b);
    const c = new FilaRespostas(b.ler(), b);
    a.definir(P, "Nova");
    await passar();
    await c.atualizar();
    expect(c.ler().textos[P].texto).toBe("Nova");
    c.definir(P, "Nova, continuada");
    await passar();
    expect(b.linhas[P]).toMatchObject({ texto: "Nova, continuada", versao: 2 });
  });
  it("continuar digitando durante o envio não perde nem conflita", async () => {
    const b = banco();
    let soltar!: () => void;
    const lento = { buscar: b.buscar, enviar: (i: ItemEnvio[]) => (b.envios.length ? b.enviar(i) : new Promise<RetornoEnvio>((ok) => (soltar = () => ok(b.enviar(i))))) };
    const f = new FilaRespostas(b.ler(), lento);
    f.definir(P, "um");
    await passar();
    f.definir(P, "um dois");
    await passar();
    soltar();
    await passar();
    expect(b.linhas[P].texto).toBe("um dois");
    expect(f.ler().situacao).toBe("salvo");
  });
  it("sessão expirada guarda e não insiste; encerrado bloqueia a edição e avisa", async () => {
    const b = banco();
    const a = armazem();
    const f = new FilaRespostas(b.ler(), b, a);
    b.modo = "expirada";
    f.definir(P, "x");
    await passar();
    await passar(60_000);
    expect(b.envios).toHaveLength(1);
    expect(f.ler().situacao).toBe("expirada");
    expect(a.m.size).toBe(1);

    const c = banco();
    const g = new FilaRespostas(c.ler(), c);
    c.modo = "encerrado";
    c.etapas = etapas({ diagnostico: { status: "concluida" } });
    g.definir(P, "tarde demais");
    await passar();
    expect(g.ler().situacao).toBe("encerrado");
    g.definir(P, "outra");
    expect(g.ler().textos[P].texto).toBe("tarde demais");
    c.modo = "ok";
    c.etapas = etapas({ diagnostico: { status: "em_andamento" } });
    await g.atualizar();
    await passar();
    expect(c.linhas[P].texto).toBe("tarde demais");
    expect(g.ler().situacao).toBe("salvo");
  });
  it("armazenamento bloqueado: avisa que nada fica guardado no aparelho", async () => {
    const b = banco();
    const f = new FilaRespostas(b.ler(), b, { getItem: () => null, setItem: () => { throw new Error("bloqueado"); }, removeItem: () => {}, chaves: () => [] });
    f.definir(P, "x");
    expect(f.ler().guardadoLocal).toBe(false);
    await passar();
    expect(b.linhas[P].texto).toBe("x");
  });
});
