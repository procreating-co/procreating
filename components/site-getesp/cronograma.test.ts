import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CURSOS, DOCENTES, INSTITUICAO, MIDIAS, TURMAS, pronto, type Turma } from "./dados";
import { acaoDaTurma, classificar, dataCurta, diaDaTurma, diaSP, periodo, validarTurma } from "./cronograma";

const t = (over: Partial<Turma> & Pick<Turma, "id">): Turma => ({
  courseId: "puncao-coleta",
  title: null,
  category: "procedimentos-pratica-clinica",
  description: null,
  startDate: null,
  endDate: null,
  city: null,
  state: null,
  image: null,
  status: "planned",
  registrationUrl: null,
  contactUrl: null,
  featured: false,
  updatedAt: "2026-12-19T10:00:00-03:00",
  ...over,
});

const puncao = CURSOS.find((c) => c.id === "puncao-coleta")!;

describe("cronograma · data em São Paulo", () => {
  it("usa o dia civil de São Paulo, não o UTC", () => {
    // 02:30 UTC de 1º de janeiro ainda é 31 de dezembro em São Paulo (UTC−3).
    expect(diaSP(new Date("2027-01-01T02:30:00Z"))).toBe("2026-12-31");
    expect(diaDaTurma("2027-01-01T01:00:00Z")).toBe("2026-12-31");
  });

  it("recusa datas sem ano ou sem horário/fuso", () => {
    expect(diaDaTurma("2027-03-14")).toBeNull();
    expect(diaDaTurma("14/03")).toBeNull();
    expect(diaDaTurma(null)).toBeNull();
  });
});

describe("cronograma · ordenação", () => {
  const turmas = [
    t({ id: "c-fev", status: "confirmed", startDate: "2027-02-10T08:00:00-03:00" }),
    t({ id: "plan-sem-data", status: "planned" }),
    t({ id: "c-jan", status: "open", startDate: "2027-01-10T08:00:00-03:00", registrationUrl: "https://exemplo.org/inscricao" }),
    t({ id: "c-dez", status: "confirmed", startDate: "2026-12-31T08:00:00-03:00" }),
    t({ id: "passada", status: "confirmed", startDate: "2026-12-15T08:00:00-03:00" }),
    t({ id: "fechada", status: "closed", startDate: "2027-05-01T08:00:00-03:00" }),
    t({ id: "conf-sem-data", status: "confirmed" }),
  ];

  it("confirmadas futuras primeiro, por data crescente, atravessando a virada do ano", () => {
    const r = classificar(turmas, "2026-12-30");
    expect(r.proximas.map((x) => x.id)).toEqual(["c-dez", "c-jan", "c-fev"]);
  });

  it("não depende da posição no array", () => {
    const r = classificar([...turmas].reverse(), "2026-12-30");
    expect(r.proximas.map((x) => x.id)).toEqual(["c-dez", "c-jan", "c-fev"]);
  });

  it("planejadas vêm depois e uma 'confirmada' sem data nunca é promovida", () => {
    const r = classificar(turmas, "2026-12-30");
    expect(r.planejadas.map((x) => x.id).sort()).toEqual(["conf-sem-data", "plan-sem-data"]);
    expect(r.proximas.find((x) => x.id === "conf-sem-data")).toBeUndefined();
  });

  it("encerradas e concluídas vão para o histórico", () => {
    const r = classificar(turmas, "2026-12-30");
    expect(r.historico.map((x) => x.id).sort()).toEqual(["fechada", "passada"]);
  });

  it("turma em andamento continua até o último dia; no dia seguinte sai", () => {
    const longa = t({ id: "longa", status: "confirmed", startDate: "2027-01-08T08:00:00-03:00", endDate: "2027-01-10T18:00:00-03:00" });
    expect(classificar([longa], "2027-01-10").proximas).toHaveLength(1);
    expect(classificar([longa], "2027-01-11").historico).toHaveLength(1);
  });

  it("sem turmas confirmadas, a lista de próximas fica vazia (estado institucional)", () => {
    expect(classificar([t({ id: "p" })], "2026-12-19").proximas).toEqual([]);
  });
});

describe("cronograma · textos e ações", () => {
  it("escreve o período sempre com ano", () => {
    expect(periodo({ startDate: "2027-03-14T08:00:00-03:00", endDate: null })).toBe("14 de março de 2027");
    expect(periodo({ startDate: "2027-03-14T08:00:00-03:00", endDate: "2027-03-16T17:00:00-03:00" })).toBe("14 a 16 de março de 2027");
    expect(periodo({ startDate: "2027-03-30T08:00:00-03:00", endDate: "2027-04-02T17:00:00-03:00" })).toBe("30 de março a 2 de abril de 2027");
    expect(periodo({ startDate: "2026-12-30T08:00:00-03:00", endDate: "2027-01-02T17:00:00-03:00" })).toBe("30 de dezembro de 2026 a 2 de janeiro de 2027");
  });

  it("CTA só aponta para destinos reais, ou não existe", () => {
    const aberta = t({ id: "a", status: "open", startDate: "2027-01-10T08:00:00-03:00", registrationUrl: "https://exemplo.org/i" });
    expect(acaoDaTurma(aberta, puncao, null)).toEqual({ rotulo: "Inscrever-se", href: "https://exemplo.org/i" });

    const conf = t({ id: "b", status: "confirmed", startDate: "2027-01-10T08:00:00-03:00" });
    expect(acaoDaTurma(conf, puncao, null)).toBeNull();
    const wa = acaoDaTurma(conf, puncao, "5551999999999")!;
    expect(wa.rotulo).toBe("Ver informações");
    expect(wa.href).toMatch(/^https:\/\/wa\.me\/5551999999999\?text=/);
    expect(decodeURIComponent(wa.href)).toContain("Punção e Coleta de Sangue (10 de janeiro de 2027)");

    expect(acaoDaTurma(null, puncao, null)).toBeNull();
    expect(acaoDaTurma(null, puncao, "5551999999999")!.rotulo).toBe("Consultar próxima turma");
    expect(acaoDaTurma(t({ id: "c", contactUrl: "https://exemplo.org/c" }), puncao, null)).toEqual({ rotulo: "Consultar próxima turma", href: "https://exemplo.org/c" });
  });

  it("data curta sempre com ano", () => {
    expect(dataCurta("2027-01-16T08:00:00-03:00")).toBe("16 jan 2027");
    expect(dataCurta(null)).toBeNull();
  });
});

describe("dados reais publicados", () => {
  it("todas as turmas cadastradas são coerentes", () => {
    expect(TURMAS.flatMap((x) => validarTurma(x))).toEqual([]);
  });

  it("a validação pega preenchimentos perigosos", () => {
    expect(validarTurma(t({ id: "x", status: "confirmed" }))).toContain("x: turma confirmada sem data");
    expect(validarTurma(t({ id: "y", startDate: "2027-03-14" }))[0]).toMatch(/ISO completo/);
    expect(validarTurma(t({ id: "z", courseId: "inexistente" }))[0]).toMatch(/não existe/);
  });

  it("nenhum contato, docente ou mídia inventado", () => {
    // Enquanto nada for confirmado, a página não pode exibir número, e-mail ou rede.
    if (!INSTITUICAO.contatos.whatsapp) {
      const fontes = fs.readdirSync(__dirname).filter((f) => /\.tsx$/.test(f)).map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
      expect(fontes).not.toMatch(/wa\.me\/55\d{10,11}/);
    }
    for (const d of DOCENTES) expect(d.nome && d.foto.src).toBeTruthy();
    for (const m of [MIDIAS.hero, MIDIAS.escola, MIDIAS.instituicoes, ...MIDIAS.galeria].filter(Boolean)) {
      expect(fs.existsSync(path.join(process.cwd(), "public", m!.src))).toBe(true);
      expect(m!.alt.length).toBeGreaterThan(8);
    }
  });

  it("fica fora do Google até existir um canal oficial", () => {
    expect(pronto({ ...INSTITUICAO.contatos, whatsapp: null, telefone: null, email: null })).toBe(false);
    expect(pronto({ ...INSTITUICAO.contatos, whatsapp: "5551999999999" })).toBe(true);
  });
});
