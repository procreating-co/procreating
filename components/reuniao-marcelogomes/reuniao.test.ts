import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHECKLISTS, ETAPAS, MODULOS, VIDEOS } from "./conteudo";
import { CHAVES, type Registros, atrasada, avisoCaptacao, contarModulo, etapa, faixaDias, indicadores, listarPendencias, noRecesso, validarLote, valorValido, diasAte } from "./estado";
import { ETAPAS_PORTAL, type Etapas } from "./portal";
import { Sincronizador, type Leitura, type Resposta } from "./sincronizador";

const etapas = Object.fromEntries(ETAPAS_PORTAL.map((e) => [e.id, { status: "bloqueada", acesso: "bloqueada", liberada_em: null, em: 0 }])) as Etapas;
const leitura = (estado: Registros = {}, atualizado: Record<string, number> = {}): Leitura => ({ perfil: "equipe", estado, atualizado, respostas: {}, etapas, aprovacoes: [] });

describe("conteúdo", () => {
  it("mantém 17 definições finais, 6 vídeos e 16 itens de configuração digital", () => {
    expect(MODULOS).toHaveLength(12);
    expect(CHECKLISTS.digital).toHaveLength(16);
    expect(CHECKLISTS.final).toHaveLength(17);
    expect(VIDEOS).toHaveLength(6);
  });
  it("não tem chaves repetidas e todas cabem no formato aceito pelo banco", () => {
    expect(new Set(CHAVES).size).toBe(CHAVES.length);
    for (const c of CHAVES) expect(c).toMatch(/^[A-Za-z0-9_.-]{1,80}$/);
  });
  it("nenhuma etapa inicial cai no recesso", () => {
    for (const e of ETAPAS) expect(noRecesso(e.inicio, e.fim)).toBe(false);
  });
});

describe("validação", () => {
  it.each([
    ["capt.data", "2026-12-21", true], ["capt.data", "2026-12-32", false], ["capt.data", "2027-02-30", false], ["capt.data", "0002-12-21", false],
    ["capt.inicio", "09:30", true], ["capt.inicio", "25:00", false],
    ["mapa.url", "https://exemplo.com/mapa", true], ["mapa.url", "javascript:alert(1)", false],
    ["video.A01.status", "aprovado", true], ["video.A01.status", "toString", false], ["video.Z9.status", "aprovado", false],
    ["chk.final.objetivo", true, true], ["chk.final.objetivo", false, false], ["chk.final.objetivo", null, true],
    ["desconhecida", true, false], ["desconhecida", null, false],
  ])("%s = %s → %s", (chave, valor, ok) => expect(valorValido(chave, valor)).toBe(ok));
  it("recusa o lote inteiro se um item for inválido", () => {
    expect(validarLote({ "chk.final.objetivo": true, "capt.data": "ontem" })).toEqual({ ok: false, invalidas: ["capt.data"] });
    expect(validarLote(null).ok).toBe(false);
  });
});

describe("indicadores", () => {
  it("começam zerados: conteúdo sugerido não conta como decisão", () => {
    const i = indicadores({}, {});
    expect([i.perguntas, i.final, i.videos, i.etapas]).toEqual([{ feitos: 0, total: 30 }, { feitos: 0, total: 17 }, { feitos: 0, total: 6 }, { feitos: 0, total: 9 }]);
    expect(i.captacao).toBe("A definir");
    expect(i.entrega).toBe("2027-01-14");
  });
  it("vídeo em edição conta como aprovado; aguardando, não", () => {
    expect(indicadores({ "video.A01.status": "edicao", "video.A02.status": "aguardando" }, {}).videos.feitos).toBe(1);
  });
  it("contagem por módulo", () => {
    expect(contarModulo({ "chk.digital.meta": true }, {}, "perfis")).toEqual({ feitos: 1, total: 16 });
    expect(contarModulo({}, { "publicos.01": { texto: "x", versao: 1, em: 1 } }, "diagnostico")).toEqual({ feitos: 1, total: 30 });
    expect(contarModulo({}, {}, "projeto")).toBeNull();
  });
  it("pendências em ordem de criação", () => {
    const p = (ordem: number) => ({ descricao: "x", responsavel: "", limite: null, status: "pendente", ordem });
    expect(listarPendencias({ "pend.bbbbbbbb": p(1), "pend.aaaaaaaa": p(2) }).map((x) => x.chave)).toEqual(["pend.bbbbbbbb", "pend.aaaaaaaa"]);
  });
});

describe("cronograma", () => {
  it("atraso só no dia seguinte ao prazo e nunca para concluídas", () => {
    expect(atrasada("2026-12-16", "pendente", "2026-12-16")).toBe(false);
    expect(atrasada("2026-12-16", "pendente", "2026-12-17")).toBe(true);
    expect(atrasada("2026-12-16", "concluido", "2026-12-20")).toBe(false);
  });
  it("recesso inclui 23/12 e 04/01", () => {
    expect([noRecesso("2026-12-22"), noRecesso("2026-12-23"), noRecesso("2027-01-04"), noRecesso("2027-01-05"), noRecesso("2026-12-22", "2027-01-05")]).toEqual([false, true, true, false, true]);
  });
  it("avisa sobre a captação sem mudar a entrega", () => {
    expect(avisoCaptacao({ "capt.data": "2026-12-21" }, "2026-12-16")).toBeNull();
    expect(avisoCaptacao({ "capt.data": "2026-12-28" }, "2026-12-16")).toMatch(/recesso/);
    expect(avisoCaptacao({ "capt.data": "2027-01-05" }, "2026-12-16")).toMatch(/Plano alternativo/);
    expect(avisoCaptacao({}, "2026-12-23")).toMatch(/22\/12/);
    expect(avisoCaptacao({}, "2026-12-16")).toBeNull();
    expect(etapa({ "capt.data": "2027-01-05" }, "entrega").fim).toBe("2027-01-14");
  });
  it("aritmética de dias atravessa o ano", () => {
    expect(faixaDias("2026-12-30", "2027-01-02")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
    expect(diasAte("2027-01-14", "2026-12-16")).toBe(29);
    expect(diasAte("2026-12-15", "2026-12-16")).toBe(-1);
  });
});

describe("sincronizador", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const armazem = () => {
    const m = new Map<string, string>();
    return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), chaves: () => [...m.keys()] };
  };
  const montar = (respostas: Resposta[], inicial: Leitura = leitura(), a = armazem()) => {
    const enviar = vi.fn(async () => respostas.shift() ?? ("ok" as Resposta));
    const buscar = vi.fn(async (): Promise<Leitura | "expirada" | "erro"> => leitura({ "chk.final.publico": true }));
    return { s: new Sincronizador(inicial, { enviar, buscar }, a), enviar, buscar, a };
  };

  it("só mostra Salvo depois da confirmação", async () => {
    const { s, enviar, a } = montar(["ok"]);
    s.definir({ "chk.final.objetivo": true });
    expect(s.ler()).toMatchObject({ situacao: "salvando", estado: { "chk.final.objetivo": true } });
    expect(a.m.size).toBe(1);
    await vi.advanceTimersByTimeAsync(200);
    expect(enviar).toHaveBeenCalledWith({ "chk.final.objetivo": true }, false);
    expect(s.ler().situacao).toBe("salvo");
    expect(a.m.size).toBe(0);
  });
  it("falha fica visível, mantém o dado e tenta de novo", async () => {
    const { s, a } = montar(["erro", "ok"]);
    s.definir({ "chk.final.objetivo": true });
    await vi.advanceTimersByTimeAsync(200);
    expect(s.ler()).toMatchObject({ situacao: "erro", estado: { "chk.final.objetivo": true } });
    expect(a.m.size).toBe(1);
    await vi.advanceTimersByTimeAsync(2_100);
    expect(s.ler().situacao).toBe("salvo");
  });
  it("edição durante o envio é reenviada com o último valor", async () => {
    let liberar!: (r: Resposta) => void;
    const lotes: unknown[] = [];
    const enviar = vi.fn((itens: unknown) => {
      lotes.push(itens);
      return lotes.length === 1 ? new Promise<Resposta>((r) => (liberar = r)) : Promise.resolve<Resposta>("ok");
    });
    const s = new Sincronizador(leitura(), { enviar, buscar: async () => "erro" });
    s.definir({ "capt.local": "Sede" });
    await vi.advanceTimersByTimeAsync(200);
    s.definir({ "capt.local": "Sede GETESP" });
    await vi.advanceTimersByTimeAsync(200);
    expect(lotes).toHaveLength(1);
    liberar("ok");
    await vi.advanceTimersByTimeAsync(200);
    expect(lotes[1]).toEqual({ "capt.local": "Sede GETESP" });
    expect(s.ler().situacao).toBe("salvo");
  });
  it("recusa valor inválido sem enviar nada", () => {
    const { s } = montar([]);
    expect(s.definir({ "capt.data": "2026-99-99" })).toBe(false);
    expect(s.ler()).toMatchObject({ situacao: "salvo", estado: {} });
  });
  it("recupera a fila de uma aba fechada, exceto o que o banco já tem mais novo", async () => {
    const a = armazem();
    a.m.set("pc.reuniao.getesp.fila.antiga", JSON.stringify({ "chk.final.objetivo": { valor: true, em: 100 }, "chk.final.publico": { valor: true, em: 100 } }));
    const { s, enviar } = montar(["ok"], leitura({}, { "chk.final.publico": 200 }), a);
    s.restaurar();
    expect(s.ler().estado).toEqual({ "chk.final.objetivo": true });
    await vi.advanceTimersByTimeAsync(50);
    expect(enviar).toHaveBeenCalledWith({ "chk.final.objetivo": true }, false);
    expect(a.m.size).toBe(0);
  });
  it("sessão expirada interrompe o envio e preserva a fila", async () => {
    const { s, enviar, a } = montar(["expirada"]);
    s.definir({ "chk.final.objetivo": true });
    await vi.advanceTimersByTimeAsync(200);
    s.definir({ "chk.final.b2b": true });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(s.ler().situacao).toBe("expirada");
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(a.m.size).toBe(1);
  });
  it("leitura de outro dispositivo não desfaz edição feita enquanto ela chegava", async () => {
    const { s, buscar } = montar(["ok"]);
    let responder!: (l: Leitura) => void;
    buscar.mockImplementationOnce(() => new Promise((r) => (responder = r)));
    const p = s.atualizar();
    s.definir({ "chk.final.objetivo": true });
    responder(leitura());
    await p;
    expect(s.ler().estado).toEqual({ "chk.final.objetivo": true });
    await vi.advanceTimersByTimeAsync(200);
    await s.atualizar();
    expect(s.ler().estado).toEqual({ "chk.final.publico": true });
  });
});
