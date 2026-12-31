import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CERTIFICACAO, CURSOS, CURSOS_PUBLICADOS, EQUIPE, ETAPAS, INSTITUICAO, MIDIAS, paginaPronta, TURMAS, equipePublicada, pronto, type Turma } from "./dados";
import { MENSAGEM_CORPORATIVA, acaoDaTurma, cidadesDaAgenda, mensagemCurso, mesesDaAgenda, classificar, cursosNaAgenda, dataCurta, diaDaTurma, diaSP, filtrarAgenda, mensagemTurma, periodo, porMes, validarTurma } from "./cronograma";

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
  local: null,
  horario: null,
  vagas: null,
  instrutores: [],
  registros: [],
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
    expect(wa.rotulo).toBe("Consultar essa turma");
    expect(wa.href).toMatch(/^https:\/\/wa\.me\/5551999999999\?text=/);
    expect(decodeURIComponent(wa.href)).toContain("Punção e Coleta Venosa, no dia 10 de janeiro de 2027");

    expect(acaoDaTurma(null, puncao, null)).toBeNull();
    expect(acaoDaTurma(null, puncao, "5551999999999")!.rotulo).toBe("Ver próximas datas");
    expect(acaoDaTurma(t({ id: "c", contactUrl: "https://exemplo.org/c" }), puncao, null)).toEqual({ rotulo: "Ver próximas datas", href: "https://exemplo.org/c" });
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
    for (const d of equipePublicada()) expect(fs.existsSync(path.join(process.cwd(), "public", d.foto!.src))).toBe(true);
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

describe("cursos e próximas turmas (accordion)", () => {
  it("sem turmas confirmadas, mantém a ordem do catálogo (nenhuma cronologia inventada)", () => {
    const itens = cursosNaAgenda(classificar([t({ id: "p", courseId: "sala-de-vacinas", status: "planned" })], "2026-12-19").proximas);
    expect(itens.map((i) => i.curso.id)).toEqual(CURSOS_PUBLICADOS.map((c) => c.id));
    expect(itens.every((i) => i.turmas.length === 0)).toBe(true);
  });

  it("cursos com turma futura vêm primeiro, pela data mais próxima; os demais seguem o catálogo", () => {
    const { proximas } = classificar(
      [
        t({ id: "vac", courseId: "sala-de-vacinas", status: "confirmed", startDate: "2027-02-20T08:00:00-03:00" }),
        t({ id: "pun-2", courseId: "puncao-coleta", status: "confirmed", startDate: "2027-04-10T08:00:00-03:00" }),
        t({ id: "pun-1", courseId: "puncao-coleta", status: "open", startDate: "2027-01-16T08:00:00-03:00" }),
        t({ id: "velha", courseId: "aph-sbv", category: "urgencia-emergencia", status: "confirmed", startDate: "2026-11-01T08:00:00-03:00" }),
      ],
      "2026-12-19",
    );
    const itens = cursosNaAgenda(proximas);
    expect(itens.map((i) => i.curso.id)).toEqual(["puncao-coleta", "sala-de-vacinas", "aph-sbv", "emergencias-clinicas", "urgencia-neonatal-pediatrica", "primeiros-socorros-pediatricos"]);
    expect(itens[0].turmas.map((x) => x.id)).toEqual(["pun-1", "pun-2"]);
    expect(itens[2].turmas).toEqual([]);
  });
});

describe("direção V4 (guardas do briefing)", () => {
  const dir = path.join(__dirname);
  const fontes = fs.readdirSync(dir).filter((f) => /\.(tsx|ts|css)$/.test(f) && !f.endsWith(".test.ts"));
  const tudo = fontes.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const pagina = fs.readFileSync(path.join(dir, "../../app/site/getesp/page.tsx"), "utf8");

  it("nenhuma fonte serifada nem itálico editorial", () => {
    expect(pagina).not.toMatch(/Serif|Playfair|Lora|Merriweather|Garamond/);
    expect(tudo).not.toMatch(/ge-serif|font-serif|font-style:\s*italic/);
  });

  // V13: a página inicial não tem menu; as internas têm só a marca e dois destinos, sem botão "Menu".
  it("navegação editorial: sem menu na inicial e sem botão Menu", () => {
    const cab = fs.readFileSync(path.join(dir, "cabecalho.tsx"), "utf8");
    expect(cab).toMatch(/caminho === ROTA[^\n]*return null/);
    expect(cab).toMatch(/rotulo: "Turmas"[\s\S]*rotulo: "Cursos"/);
    expect(tudo).not.toMatch(/>\s*Menu\s*</);
  });

  it("sem frases reprovadas e sem números institucionais sem fonte", () => {
    for (const frase of ["O conhecimento prepara", "Conhecimento em movimento", "Seu próximo passo começa aqui", "vai além da sala de aula", "Data a definir", "Canais oficiais de contato em atualização"]) {
      expect(tudo).not.toContain(frase);
    }
    expect(JSON.stringify(INSTITUICAO)).not.toMatch(/2008|\+20/);
  });
});

describe("direção V5 (guardas do briefing)", () => {
  const dir = path.join(__dirname);
  const fontes = fs
    .readdirSync(dir)
    .filter((f) => /\.(tsx|ts|css)$/.test(f) && !f.endsWith(".test.ts"))
    .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
    .join("\n");
  const pagina = fs.readFileSync(path.join(dir, "../../app/site/getesp/page.tsx"), "utf8");
  // Só o texto visível: comentários (/* */ e //) ficam de fora, pois documentam as pendências.
  const visivel = fontes.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("nenhuma alegação de certificação ou reconhecimento sem comprovação", () => {
    for (const proibido of [/MEC/, /internacional/i, /válido em todo/i, /habilitação profissional/i, /reconhecid[oa]/i, /credenciad[oa]/i]) {
      expect(visivel).not.toMatch(proibido);
    }
  });

  it("datas e números institucionais pendentes não são publicados", () => {
    for (const pendente of [/\b2008\b/, /\b2010\b/, /15 instrutores/i, /16 simuladores/i, /42 alunos/i]) {
      expect(visivel).not.toMatch(pendente);
    }
  });

  it("WhatsApp confirmado gera CTA contextual para cada curso", () => {
    expect(INSTITUICAO.contatos.whatsapp).toBe("5551993365261");
    for (const c of CURSOS_PUBLICADOS) {
      const a = acaoDaTurma(null, c)!;
      expect(a.rotulo).toBe("Ver próximas datas");
      expect(decodeURIComponent(a.href)).toContain(c.titulo);
      expect(a.href.startsWith("https://wa.me/5551993365261?text=")).toBe(true);
    }
  });

  it("o termo de busca continua no título e na descrição", () => {
    expect(pagina).toContain("Cursos e Treinamentos em Saúde");
    expect(pagina).toMatch(/Cursos e treinamentos em saúde presenciais da GETESP/);
  });
});

describe("V6 · catálogo ampliado e equipe", () => {
  it("catálogo com os cursos do briefing; Cálculo de Medicamentos fica oculto até confirmação", () => {
    expect(CURSOS.map((c) => c.titulo)).toEqual([
      "APH e Suporte Básico de Vida",
      "Emergências Clínicas",
      "Urgência e Emergência Neonatal e Pediátrica",
      "Punção e Coleta Venosa",
      "Sala de Vacinas",
      "Primeiros Socorros Pediátricos",
      "Cálculo e Administração de Medicamentos",
    ]);
    const calc = CURSOS.find((c) => c.id === "calculo-medicamentos")!;
    expect(calc.publicado).toBe(false);
    expect(calc.pendencia).toBeTruthy();
    expect(CURSOS_PUBLICADOS.map((c) => c.id)).not.toContain("calculo-medicamentos");
    expect(validarTurma(t({ id: "c", courseId: "calculo-medicamentos" }))[0]).toMatch(/não publicado/);
  });

  it("ninguém da equipe aparece sem apresentação validada e foto real", () => {
    expect(EQUIPE.length).toBe(8);
    expect(equipePublicada()).toEqual([]);
    const completo = { ...EQUIPE[0], validado: true, foto: { tipo: "imagem" as const, src: "/x.jpg", alt: "Retrato" } };
    expect(equipePublicada([completo, { ...EQUIPE[1], validado: true }]).map((p) => p.id)).toEqual([completo.id]);
    // Nenhuma formação ou resumo cadastrado sem fonte.
    for (const p of EQUIPE) expect(p.formacao.length === 0 && p.resumo === null).toBe(true);
  });
});

describe("V7 · fotografia real e textos", () => {
  it("toda mídia publicada aponta para um arquivo real em /public, com alt descritivo", () => {
    const midias = [MIDIAS.hero, MIDIAS.escola, MIDIAS.instituicoes, MIDIAS.marcelo, ...MIDIAS.galeria].filter((m) => m !== null);
    expect(midias.length).toBeGreaterThan(0);
    for (const m of midias) {
      expect(fs.existsSync(path.join(process.cwd(), "public", m.src))).toBe(true);
      expect(m.alt.length).toBeGreaterThan(30);
    }
  });

  it("capítulos da metodologia conforme o briefing V7", () => {
    expect(ETAPAS.map((e) => e.nome)).toEqual(["Aprendizado", "Treinamento", "Simulação"]);
  });
});

describe("V8 · agenda 2027 (diagnóstico 6.2)", () => {
  const HOJE = "2026-12-30";
  const { proximas, planejadas } = classificar(TURMAS, HOJE);
  const ids = (l: Turma[]) => l.map((x) => x.id);

  it("todas as turmas com data aparecem em ordem cronológica, independente da ordem do array", () => {
    expect(ids(proximas)).toEqual([
      "puncao-coleta-poa-2027-01",
      "aph-sbv-tapejara-2027-01",
      "puncao-coleta-passo-fundo-2027-01",
      "neonatal-pediatrica-poa-2027-04",
      "puncao-coleta-erechim-2027-04",
      "aph-sbv-passo-fundo-2027-04",
      "emergencias-clinicas-poa-2027-05",
      "aph-sbv-santa-maria-2027-06",
      "puncao-coleta-santa-maria-2027-06",
    ]);
    expect(ids(classificar([...TURMAS].reverse(), HOJE).proximas)).toEqual(ids(proximas));
  });

  it("a data divergente de APH e SBV em Porto Alegre não é publicada como definitiva", () => {
    const poa = TURMAS.find((x) => x.id === "aph-sbv-poa-2027")!;
    expect(poa.status).toBe("planned");
    expect(poa.startDate).toBeNull();
    expect(poa.pendencia).toMatch(/divergente/i);
    expect(ids(planejadas)).toEqual(["aph-sbv-poa-2027"]);
  });

  it("pendências de Tapejara e Santa Maria ficam registradas nos dados", () => {
    expect(TURMAS.find((x) => x.id === "aph-sbv-tapejara-2027-01")!.pendencia).toMatch(/22 e 24/);
    for (const id of ["aph-sbv-santa-maria-2027-06", "puncao-coleta-santa-maria-2027-06"]) expect(TURMAS.find((x) => x.id === id)!.pendencia).toMatch(/combo/);
  });

  it("datas passadas saem da agenda automaticamente", () => {
    expect(ids(classificar(TURMAS, "2027-01-11").proximas)[0]).toBe("aph-sbv-tapejara-2027-01");
    expect(classificar(TURMAS, "2027-06-07").proximas).toEqual([]);
  });

  it("textos de data: dias seguidos, dias específicos e dia único", () => {
    const t = (id: string) => TURMAS.find((x) => x.id === id)!;
    expect(periodo(t("puncao-coleta-poa-2027-01"))).toBe("9 e 10 de janeiro de 2027");
    expect(periodo(t("aph-sbv-tapejara-2027-01"))).toBe("22 e 24 de janeiro de 2027");
    expect(periodo(t("neonatal-pediatrica-poa-2027-04"))).toBe("10 de abril de 2027");
  });

  it("WhatsApp de cada turma já leva curso, cidade e data", () => {
    const poa = TURMAS.find((x) => x.id === "puncao-coleta-poa-2027-01")!;
    expect(mensagemTurma(poa)).toBe("Olá! Gostaria de informações sobre a turma de Punção e Coleta Venosa em Porto Alegre, nos dias 9 e 10 de janeiro de 2027.");
    const curso = CURSOS.find((c) => c.id === "puncao-coleta")!;
    const a = acaoDaTurma(poa, curso)!;
    expect(a.rotulo).toBe("Consultar essa turma");
    expect(decodeURIComponent(a.href)).toContain("em Porto Alegre, nos dias 9 e 10 de janeiro de 2027");
    for (const x of proximas) expect(decodeURIComponent(acaoDaTurma(x, CURSOS.find((c) => c.id === x.courseId)!)!.href)).toContain(x.city!);
  });

  it("filtros por cidade e curso, e agrupamento por mês", () => {
    expect(cidadesDaAgenda(proximas)).toEqual(["Porto Alegre", "Tapejara", "Passo Fundo", "Erechim", "Santa Maria"]);
    expect(ids(filtrarAgenda(proximas, { cidade: "Porto Alegre", curso: null }))).toEqual([
      "puncao-coleta-poa-2027-01",
      "neonatal-pediatrica-poa-2027-04",
      "emergencias-clinicas-poa-2027-05",
    ]);
    expect(filtrarAgenda(proximas, { cidade: "Tapejara", curso: "puncao-coleta" })).toEqual([]);
    expect(porMes(proximas).map((m) => m.mes)).toEqual(["janeiro", "abril", "maio", "junho"]);
  });

  it("V12: os seis cursos publicados têm página, sem nenhum dado comercial inventado", () => {
    expect(CURSOS.filter((c) => paginaPronta(c)).map((c) => c.id)).toEqual(CURSOS_PUBLICADOS.map((c) => c.id));
    expect(paginaPronta(CURSOS.find((c) => c.id === "calculo-medicamentos")!)).toBe(false);
    for (const c of CURSOS.filter((c) => paginaPronta(c))) {
      expect(c.detalhes!.investimento).toBeNull();
      expect(c.detalhes!.cargaHoraria).toBeNull();
      expect(c.detalhes!.conteudo).toEqual([]);
      expect(c.detalhes!.professores).toEqual([]);
    }
  });

  it("certificação por curso só com o que o diagnóstico informou", () => {
    expect(CERTIFICACAO.entregas).toEqual([
      { cursoId: "aph-sbv", texto: "2 certificados e a carteirinha de socorrista" },
      { cursoId: "puncao-coleta", texto: "1 certificado" },
    ]);
  });
});

describe("V9 · refinamento de conversão", () => {
  const proximas = classificar(TURMAS, "2026-12-30").proximas;

  it("filtro por mês e lista de meses em ordem cronológica", () => {
    expect(mesesDaAgenda(proximas).map((m) => m.nome)).toEqual(["Janeiro de 2027", "Abril de 2027", "Maio de 2027", "Junho de 2027"]);
    // O valor de cada opção do select é exatamente o que o filtro compara.
    for (const m of mesesDaAgenda(proximas)) expect(filtrarAgenda(proximas, { cidade: null, curso: null, mes: m.id }).length).toBeGreaterThan(0);
    expect(mesesDaAgenda(proximas)[1].id).toBe("2027-04");
    expect(filtrarAgenda(proximas, { cidade: null, curso: null, mes: "2027-04" }).map((t) => t.city)).toEqual(["Porto Alegre", "Erechim", "Passo Fundo"]);
    expect(filtrarAgenda(proximas, { cidade: "Santa Maria", curso: "aph-sbv", mes: "2027-06" })).toHaveLength(1);
  });

  it("o resumo da agenda mostra as 3 próximas turmas válidas", () => {
    expect(proximas.slice(0, 3).map((t) => t.id)).toEqual(["puncao-coleta-poa-2027-01", "aph-sbv-tapejara-2027-01", "puncao-coleta-passo-fundo-2027-01"]);
  });

  it("mensagens de WhatsApp com contexto (curso, cidade, data, tipo de interesse)", () => {
    expect(mensagemCurso("Punção e Coleta Venosa")).toBe("Olá! Gostaria de informações sobre o curso de Punção e Coleta Venosa.");
    expect(MENSAGEM_CORPORATIVA).toContain("proposta");
    const tapejara = proximas.find((t) => t.id === "aph-sbv-tapejara-2027-01")!;
    expect(mensagemTurma(tapejara)).toBe("Olá! Gostaria de informações sobre a turma de APH e Suporte Básico de Vida em Tapejara, nos dias 22 e 24 de janeiro de 2027.");
  });

  it("nome padronizado: Punção e Coleta Venosa em todo o site", () => {
    const dir = path.join(__dirname);
    const fontes = fs.readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"));
    for (const f of fontes) expect(fs.readFileSync(path.join(dir, f), "utf8"), f).not.toMatch(/Coleta de Sangue/);
  });

  it("páginas de curso sem preço, vagas ou urgência artificial", () => {
    const fonte = ["pagina-curso.tsx", "pagina-turma.tsx", "busca.tsx", "acoes.tsx", "inicio.tsx"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(fonte).not.toMatch(/R\$|vagas (limitadas|disponíveis)|últimas vagas|inscrições abertas/i);
  });
});

describe("V12 · turma como produto e avisos", async () => {
  const c = await import("./cronograma");
  const d = await import("./dados");
  const proximas = classificar(TURMAS, "2026-12-31").proximas;

  it("ordem cronológica em toda lista (15 de maio nunca antes de 10 de abril)", () => {
    const ue = proximas.filter((t) => t.category === "urgencia-emergencia").map((t) => t.startDate!);
    expect([...ue].sort()).toEqual(ue);
  });

  it("combinação vazia gera alternativas reais", () => {
    const e = { cidade: "Erechim", curso: "aph-sbv" };
    const a = c.alternativas(proximas, e);
    // De Erechim, a turma de APH mais próxima é a de Passo Fundo (~70 km), não a de Tapejara? Medido de verdade:
    const km = (n: string) => c.distanciaKm(d.cidadePorNome("Erechim")!, d.cidadePorNome(n)!);
    const esperado = ["Tapejara", "Passo Fundo", "Santa Maria"].sort((x, y) => km(x) - km(y))[0];
    expect(a.maisProxima?.turma.city).toBe(esperado);
    expect(a.naCidade.map((t) => t.courseId)).toEqual(["puncao-coleta"]);
  });

  it("toda turma com data tem página; turma sem data (APH em Porto Alegre) não", () => {
    const ids = c.turmasComPagina().map((t) => t.id);
    expect(ids).toHaveLength(9);
    expect(ids).not.toContain("aph-sbv-poa-2027");
    expect(c.turmaPorId("puncao-coleta-poa-2027-01")?.city).toBe("Porto Alegre");
    expect(c.urlTurma({ id: "x" })).toBe("/site/getesp/turmas/x");
  });

  it("depois da data a página continua como registro e aponta para a próxima edição", () => {
    const poa = c.turmaPorId("puncao-coleta-poa-2027-01")!;
    expect(c.situacao(poa, "2027-01-08")).toBe("futura");
    expect(c.situacao(poa, "2027-01-10")).toBe("andamento");
    expect(c.situacao(poa, "2027-01-11")).toBe("realizada");
    const depois = classificar(TURMAS, "2027-01-11").proximas;
    expect(c.proximaEdicao(poa, depois)?.id).toBe("puncao-coleta-passo-fundo-2027-01");
  });

  it("datas relativas corretas e sem urgência artificial", () => {
    const poa = c.turmaPorId("puncao-coleta-poa-2027-01")!;
    expect(c.textoFaltam(poa, "2026-12-31")).toBe("Faltam 9 dias");
    expect(c.textoFaltam(poa, "2027-01-08")).toBe("Falta 1 dia");
    expect(c.textoFaltam(poa, "2027-01-09")).toBe("Acontecendo agora");
    expect(c.textoFaltam(poa, "2027-01-11")).toBeNull();
  });

  it("calendário: um evento de dia inteiro por dia de aula (horário não informado)", () => {
    const tap = c.turmaPorId("aph-sbv-tapejara-2027-01")!;
    const ics = c.icsDaTurma(tap, "https://x/t");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2); // 22 e 24, não 22 a 24
    expect(ics).toContain("DTSTART;VALUE=DATE:20270122");
    expect(ics).toContain("DTEND;VALUE=DATE:20270125");
    expect(ics).toContain("LOCATION:Tapejara / RS");
    expect(ics).toContain("Horário a confirmar");
  });

  it("mensagem montada: consulta de inscrição com curso, cidade, data e dúvidas marcadas", () => {
    const poa = c.turmaPorId("puncao-coleta-poa-2027-01")!;
    expect(c.mensagemInscricao(poa)).toBe("Olá! Gostaria de consultar a inscrição na turma de Punção e Coleta Venosa em Porto Alegre, nos dias 9 e 10 de janeiro de 2027.");
    expect(c.mensagemInscricao(poa, ["hospedagem", "pagamento"])).toMatch(/Também quero saber: valor e formas de pagamento e hospedagem na cidade\.$/);
    expect(c.mensagemAviso("Punção e Coleta Venosa", "Tapejara")).toBe("Olá! Quero ser avisado quando abrir turma de Punção e Coleta Venosa em Tapejara.");
  });

  it("cidades com coordenadas reais e página própria", () => {
    expect(d.CIDADES.map((x) => x.nome).sort()).toEqual(c.cidadesDaAgenda(proximas).sort());
    expect(c.distanciaKm(d.cidadePorNome("Porto Alegre")!, d.cidadePorNome("Santa Maria")!)).toBeGreaterThan(230);
    expect(c.distanciaKm(d.cidadePorNome("Porto Alegre")!, d.cidadePorNome("Santa Maria")!)).toBeLessThan(270);
  });

  it("paleta V13: tinta, papel, cinza e um só vermelho de ação; sem azul nem âmbar", () => {
    const css = fs.readFileSync(path.join(__dirname, "getesp.css"), "utf8");
    for (const cor of ["#101820", "#f6f6f3", "#d8dadc", "#b20d18"]) expect(css.toLowerCase()).toContain(cor);
    expect(css).not.toMatch(/--ouro|#f0a900|--nitrila|#6c8cf0|#071a40|#eef2f8/i);
    const fontes = fs.readdirSync(__dirname).filter((f) => f.endsWith(".tsx")).map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(fontes).not.toMatch(/<section[^>]*bg-\[var\(--sinal\)\]/);
    expect(fontes).not.toMatch(/var\(--(noite|gelo|nitrila)\)|#2b4fb8/);
  });

  it("nenhum conteúdo escondido esperando rolagem", () => {
    const fontes = fs.readdirSync(__dirname).filter((f) => /\.(tsx|css)$/.test(f)).map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(fontes).not.toMatch(/ge-revela|useRevelar|IntersectionObserver/);
  });

  it("escolas: nenhuma alegação de conformidade com a Lei Lucas antes da validação jurídica", () => {
    const pagina = fs.readFileSync(path.join(__dirname, "../../app/site/getesp/escolas/page.tsx"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(d.VALIDACOES.escolasJuridico).toBe(false);
    expect(pagina).not.toMatch(/em dia com a Lei|cumpre a lei|atende (à|a) lei|como a lei pede/i);
    expect(pagina).toContain("indexar: VALIDACOES.escolasJuridico");
  });
});

describe("V12 · pedido de aviso (validação do servidor)", async () => {
  const { normalizarTelefone, validarPedido } = await import("../../lib/getesp/avisos");
  const base = { curso: "puncao-coleta", cidade: "Tapejara", whatsapp: "(54) 99123-4567", ciencia: true, submission_id: "6b0f3c1e-1b2a-4c3d-9e8f-0a1b2c3d4e5f" };

  it("normaliza telefone brasileiro para E.164", () => {
    expect(normalizarTelefone("(54) 99123-4567")).toEqual({ ok: true, e164: "+5554991234567" });
    expect(normalizarTelefone("+55 51 3333-4444")).toEqual({ ok: true, e164: "+555133334444" });
    expect(normalizarTelefone("123").ok).toBe(false);
    expect(normalizarTelefone("(54) 89123-4567").ok).toBe(false);
  });

  it("só aceita curso publicado, cidade atendida e concordância marcada", () => {
    expect(validarPedido(base).ok).toBe(true);
    expect(validarPedido({ ...base, curso: "calculo-medicamentos" }).ok).toBe(false);
    expect(validarPedido({ ...base, cidade: "Pelotas" }).ok).toBe(false);
    expect(validarPedido({ ...base, ciencia: false }).ok).toBe(false);
    expect(validarPedido({ ...base, submission_id: "x" }).ok).toBe(false);
  });
});

describe("V13 · redução editorial", async () => {
  const c = await import("./cronograma");
  const proximas = classificar(TURMAS, "2026-12-31").proximas;
  const ler = (f: string) => fs.readFileSync(path.join(__dirname, f), "utf8");
  const ids = (ts: { id: string }[]) => ts.map((t) => t.id);

  it("uma busca só: curso, cidade, os dois juntos, sem acento e por mês", () => {
    expect(ids(c.buscarTurmas(proximas, "Porto Alegre").turmas)).toEqual(["puncao-coleta-poa-2027-01", "neonatal-pediatrica-poa-2027-04", "emergencias-clinicas-poa-2027-05"]);
    expect(c.buscarTurmas(proximas, "puncao").turmas.every((t) => t.courseId === "puncao-coleta")).toBe(true);
    expect(c.buscarTurmas(proximas, "Punção").turmas).toHaveLength(4);
    expect(ids(c.buscarTurmas(proximas, "aph passo fundo").turmas)).toEqual(["aph-sbv-passo-fundo-2027-04"]);
    expect(ids(c.buscarTurmas(proximas, "poa coleta").turmas)).toEqual(["puncao-coleta-poa-2027-01"]);
    expect(c.buscarTurmas(proximas, "abril").turmas.map((t) => t.startDate!.slice(5, 7))).toEqual(["04", "04", "04"]);
    expect(c.buscarTurmas(proximas, "  ").turmas).toEqual(proximas);
  });

  it("busca sem resultado reconhece curso e cidade para oferecer saídas", () => {
    const r = c.buscarTurmas(proximas, "aph erechim");
    expect(r.turmas).toEqual([]);
    expect(r.curso?.id).toBe("aph-sbv");
    expect(r.cidade?.nome).toBe("Erechim");
    const v = c.buscarTurmas(proximas, "vacinas");
    expect(v.turmas).toEqual([]);
    expect(v.curso?.id).toBe("sala-de-vacinas");
    expect(c.buscarTurmas(proximas, "xyz").curso).toBeNull();
  });

  it("primeiros socorros leva ao curso pediátrico, não ao APH", () => {
    const r = c.buscarTurmas(proximas, "primeiros socorros");
    expect(r.curso?.id).toBe("primeiros-socorros-pediatricos");
    expect(r.turmas.some((t) => t.courseId === "aph-sbv")).toBe(false);
  });

  it("listas sempre com ano e em ordem cronológica", () => {
    expect(c.dataLista(proximas[0])).toBe("09–10 janeiro 2027");
    expect(c.dataLista(c.turmaPorId("aph-sbv-tapejara-2027-01")!)).toBe("22 e 24 janeiro 2027");
  });

  it("página inicial: cinco blocos, hero institucional, sem compasso, matriz nem catálogo repetido", () => {
    const inicio = ler("inicio.tsx");
    expect(inicio).toContain("Cursos e Treinamentos");
    expect(inicio).toContain("Conhecimento que se desenvolve na prática.");
    expect(inicio).toContain("Explorar cursos");
    expect(inicio).toContain("Encontre sua próxima turma.");
    expect(inicio).toContain("Aprender exige prática. E a prática exige orientação.");
    expect(inicio).toContain("Experiência que se transforma em conhecimento.");
    expect(inicio).not.toMatch(/Compasso|<Agenda|CURSOS_PUBLICADOS\.map|Você vai errar|Marcelo ensina o que faz|Onde você quer treinar/);
    expect((inicio.match(/<section/g) ?? []).length).toBe(5);
  });

  it("o compasso mora na página de APH e SBV", () => {
    expect(ler("pagina-curso.tsx")).toMatch(/curso\.id === "aph-sbv"[\s\S]*<Compasso \/>/);
  });

  it("nenhum botão promete reserva: o texto é Consultar inscrição", () => {
    const tudo = fs.readdirSync(__dirname).filter((f) => f.endsWith(".tsx")).map(ler).join("\n");
    expect(tudo).not.toMatch(/Reservar vaga|reservar uma vaga/);
    expect(ler("acoes.tsx")).toContain('rotulo = "Consultar inscrição"');
  });
});
