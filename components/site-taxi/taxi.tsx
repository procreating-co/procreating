"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { TAXI, linkTelefone, linkWhatsapp, MENSAGEM_PADRAO, telefoneLegivel, type Case } from "./config";
import { Estrada } from "./estrada";
import { Formulario } from "./formulario";
import { Acao, Capitulo, CLARO, EASE, ESCURO, H2, Linhas, Pendente, PX, Quadro, Reveal, Valor, WRAP } from "./primitivos";
import "./taxi.css";

/**
 * Site do táxi especializado em PCD: capítulos numerados, do primeiro contato ao agendamento.
 * Direção de arte da pasta de referências (preto editorial, off-white, amarelo pontual, tipografia
 * suíça em caixa alta). Todo dado do profissional vem de `config.ts`; o que não foi confirmado
 * aparece como "a confirmar", sem nenhuma afirmação inventada.
 */

const NAV = [
  { href: "#atendimento", rotulo: "Atendimento" },
  { href: "#como-funciona", rotulo: "Como funciona" },
  { href: "#veiculo", rotulo: "O veículo" },
  { href: "#perguntas", rotulo: "Perguntas" },
];

function Marca() {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className="grid size-7 place-items-center bg-[var(--sol)] text-[13px] font-extrabold text-[var(--preto)]">
        T
      </span>
      <span className="tx-rotulo !tracking-[0.16em] text-[var(--papel)]">{TAXI.nome ? `${TAXI.nome} · Táxi` : "Táxi · Atendimento PCD"}</span>
    </span>
  );
}

function Topo() {
  const [solido, setSolido] = useState(false);
  useEffect(() => {
    const aoRolar = () => setSolido(window.scrollY > 40);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${solido ? "bg-[var(--preto)]/92 backdrop-blur-md" : ""}`}>
      <div className={`${WRAP} ${PX} flex h-16 items-center justify-between gap-6 lg:h-20`}>
        <a href="#inicio" className="tx-foco min-h-11 content-center" aria-label="Início">
          <Marca />
        </a>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="tx-link tx-foco inline-flex min-h-11 items-center text-[15px] font-medium text-[var(--papel)]">
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#agendar" className="tx-acao tx-acao-p min-h-11 bg-[var(--sol)] text-[var(--preto)]">
          Agendar
        </a>
      </div>
    </header>
  );
}

// ───────────────────────────── 00 · Hero ─────────────────────────────

function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-t" data-palco className="tx-palco">
      <div className="tx-pin">
        <Estrada />
        <div className={`tx-hero ${PX}`}>
          <div className={`${WRAP} flex h-full flex-col justify-end`}>
            <p className="tx-rotulo tx-entra tx-baixa text-[var(--sol)]" style={{ ["--d" as string]: "0.2s" }}>
              Táxi · Pessoas com deficiência e mobilidade reduzida
            </p>
            <h1 id="hero-t" className="tx-display tx-h1 mt-5">
              {["Cada destino", "importa.", "Cada pessoa", "também."].map((l, i) => (
                <span key={l} className="tx-linha">
                  <span className={`tx-sobe ${i === 3 ? "tx-grifo" : ""}`} style={{ ["--i" as string]: i }}>
                    {l}{" "}
                  </span>
                </span>
              ))}
            </h1>
            <div className="mt-7 grid gap-6 lg:mt-9 lg:grid-cols-12 lg:items-end">
              <p className="tx-entra tx-baixa max-w-[34ch] text-[18px] leading-snug text-[var(--papel)]/90 lg:col-span-5 lg:text-[21px]" style={{ ["--d" as string]: "1s" }}>
                Transporte especializado para pessoas com deficiência e mobilidade reduzida.
              </p>
              <div className="tx-entra flex flex-col gap-3 sm:flex-row lg:col-span-7 lg:justify-end" style={{ ["--d" as string]: "1.15s" }}>
                <Acao href="#agendar">Agendar minha corrida</Acao>
                <Acao href="#atendimento" tipo="secundario" className="text-[var(--papel)]">
                  Conheça o atendimento
                </Acao>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 01 · Manifesto ─────────────────────────────

function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 60%"] });
  const regua = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <section aria-labelledby="manifesto-t" className={`${CLARO} relative z-[1]`}>
      <div ref={ref} className={WRAP}>
        <Reveal>
          <Capitulo n="01" claro>
            Manifesto
          </Capitulo>
        </Reveal>
        <h2 id="manifesto-t" className="tx-display tx-preenche mt-10 text-[clamp(2.8rem,10.4vw,10rem)]">
          Mobilidade também é ser compreendido.
        </h2>
        <motion.div aria-hidden="true" className="mt-12 h-[6px] origin-left bg-[var(--sol)] lg:mt-16" style={{ scaleX: regua }} />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5 lg:col-start-1">
            <p className="tx-display text-[clamp(1.6rem,3vw,2.6rem)] !leading-[1]">
              Ouvir.
              <br />
              Combinar.
              <br />
              Chegar.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <p className="max-w-[46ch] text-[19px] leading-relaxed lg:text-[21px]">
              Cada passageiro tem um jeito de embarcar, um ritmo e uma forma de se comunicar. O atendimento começa antes da corrida: perguntando, ouvindo e combinando o que faz diferença para você.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 02 · Diferenciais ─────────────────────────────

type Diferencial = { n: string; nome: string; texto: string; estilo: string; grande?: boolean };

function diferenciais(): Diferencial[] {
  const lista: Diferencial[] = [
    { n: "01", nome: "Atendimento personalizado", texto: "Cada corrida é combinada com você: como embarcar, onde parar e o que torna o trajeto mais tranquilo.", estilo: "bg-[var(--grafite)] lg:col-span-7 lg:row-span-2", grande: true },
    { n: "02", nome: "Corridas com agendamento", texto: "Data e horário marcados com antecedência, para você organizar o dia.", estilo: "bg-[var(--papel)] text-[var(--preto)] lg:col-span-5" },
    { n: "03", nome: "Planejamento do deslocamento", texto: "Trajeto, pontos de embarque e tempo pensados antes de sair.", estilo: "bg-[var(--sol)] text-[var(--preto)] lg:col-span-5" },
    { n: "04", nome: "Comunicação direta", texto: "Você conversa com quem vai dirigir, sem intermediários.", estilo: "border border-[var(--papel)]/25 lg:col-span-4" },
    { n: "05", nome: "Atenção às necessidades individuais", texto: "Ritmo, espaço e tempo de embarque respeitados do início ao fim.", estilo: "bg-[var(--grafite)] lg:col-span-8", grande: true },
  ];
  if (TAXI.recorrente) lista.push({ n: "06", nome: "Atendimento recorrente", texto: "Trajetos frequentes, como trabalho ou tratamento, combinados uma vez e mantidos na agenda.", estilo: "border border-[var(--papel)]/25 lg:col-span-12" });
  return lista;
}

function Diferenciais() {
  return (
    <section id="atendimento" aria-labelledby="dif-t" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="02">Diferenciais</Capitulo>
        </Reveal>
        <Linhas id="dif-t" className={`${H2} mt-8`} linhas={["Uma experiência", "pensada para", "cada trajeto."]} />
        <ul className="mt-16 grid grid-cols-1 gap-3 lg:mt-24 lg:grid-cols-12">
          {diferenciais().map((d, i) => (
            <motion.li
              key={d.n}
              className={`tx-card group relative flex min-h-[15rem] flex-col justify-between overflow-hidden p-6 sm:p-8 ${d.estilo} ${d.grande ? "lg:min-h-[22rem]" : ""}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8%" }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: EASE }}
            >
              <span aria-hidden="true" className={`tx-numero tx-display ${d.grande ? "text-[clamp(6rem,16vw,15rem)]" : "text-[clamp(4rem,9vw,7rem)]"}`}>
                {d.n}
              </span>
              <div className="relative">
                <span aria-hidden="true" className="tx-barra" />
                <h3 className={`tx-display mt-5 ${d.grande ? "text-[clamp(1.9rem,3.6vw,3.3rem)]" : "text-[clamp(1.6rem,2.4vw,2.2rem)]"}`}>{d.nome}</h3>
                <p className="mt-3 max-w-[42ch] text-[17px] leading-relaxed opacity-90">{d.texto}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ───────────────────────────── 03 · Como funciona ─────────────────────────────

const PASSOS = [
  { n: "01", nome: "Entre em contato.", texto: "Pelo WhatsApp ou por telefone. Uma mensagem basta para começar." },
  { n: "02", nome: "Informe o trajeto e suas necessidades.", texto: "Origem, destino, data, horário e o que precisa ser combinado para o embarque." },
  { n: "03", nome: "Confirme o agendamento.", texto: "Com tudo combinado, a corrida fica marcada. É só estar pronto na hora." },
];

const CONVERSA = [
  { de: "voce", texto: "Olá! Gostaria de agendar uma corrida." },
  { de: "voce", texto: "Origem: [seu endereço]\nDestino: [para onde vai]\nData e horário: [quando]\nObservações: vou com cadeira de rodas dobrável." },
  { de: "motorista", texto: "Combinado! Corrida confirmada. Até lá." },
];

function ComoFunciona() {
  const [ativo, setAtivo] = useState(0);
  const itens = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtivo(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    itens.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <section id="como-funciona" aria-labelledby="como-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="03" claro>
            Como funciona
          </Capitulo>
        </Reveal>
        <Linhas id="como-t" className={`${H2} mt-8`} linhas={["Seu trajeto", "começa com", "uma conversa."]} />
        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <ol className="relative lg:col-span-7">
            <span aria-hidden="true" className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-[var(--preto)]/25" />
            <motion.span aria-hidden="true" className="absolute left-[1.35rem] top-6 w-[3px] -translate-x-px bg-[var(--preto)]" animate={{ height: `calc(${(ativo / (PASSOS.length - 1)) * 100}% - ${ativo === PASSOS.length - 1 ? 3 : 0}rem)` }} transition={{ duration: 0.6, ease: EASE }} />
            {PASSOS.map((p, i) => (
              <li key={p.n} ref={(el) => { itens.current[i] = el; }} data-i={i} className="relative pb-12 pl-20 last:pb-0 lg:pb-20">
                <button
                  type="button"
                  onClick={() => setAtivo(i)}
                  aria-pressed={ativo === i}
                  aria-label={`Passo ${p.n}: ${p.nome}`}
                  className={`tx-passo tx-foco absolute left-0 top-0 grid size-11 place-items-center text-[15px] font-bold transition-colors duration-300 ${i <= ativo ? "bg-[var(--preto)] text-[var(--sol)]" : "border border-[var(--preto)]/40 bg-[var(--papel)] text-[var(--preto)]"}`}
                >
                  {p.n}
                </button>
                <h3 className={`tx-display text-[clamp(1.7rem,3.6vw,3.2rem)] transition-opacity duration-500 ${i === ativo ? "" : "lg:opacity-40"}`}>{p.nome}</h3>
                <p className="mt-3 max-w-[44ch] text-[18px] leading-relaxed text-[var(--tinta-suave)]">{p.texto}</p>
              </li>
            ))}
          </ol>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="mx-auto max-w-[360px] border-[10px] border-[var(--preto)] bg-[#e9e5da] p-4 pb-6" aria-label="Exemplo de conversa" role="img">
                <p className="tx-rotulo mb-4 text-center text-[var(--tinta-suave)]">Exemplo de conversa</p>
                <div className="flex min-h-[19rem] flex-col justify-end gap-2.5">
                  <AnimatePresence initial={false}>
                    {CONVERSA.slice(0, ativo + 1).map((m) => (
                      <motion.p
                        key={m.texto}
                        initial={{ opacity: 0, y: 14, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className={`max-w-[85%] whitespace-pre-line px-3.5 py-2.5 text-[14px] leading-snug ${m.de === "voce" ? "self-end bg-[var(--preto)] text-[var(--papel)]" : "self-start bg-white text-[var(--preto)]"}`}
                      >
                        {m.texto}
                      </motion.p>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 04 · Destinos ─────────────────────────────

type Destino = { palavra: string; nome: string; estilo: string; tamanho: string };

function destinos(): Destino[] {
  const lista: Destino[] = [
    { palavra: "Consultas", nome: "Consultas e compromissos", estilo: "bg-[var(--sol)] text-[var(--preto)]", tamanho: "lg:col-span-7 lg:row-span-2 lg:min-h-[34rem]" },
    { palavra: "Trabalho", nome: "Trabalho", estilo: "bg-[var(--grafite)] text-[var(--papel)]", tamanho: "lg:col-span-5" },
    { palavra: "Estudos", nome: "Estudos", estilo: "bg-[var(--papel)] text-[var(--preto)]", tamanho: "lg:col-span-5" },
    { palavra: "Passeios", nome: "Passeios e eventos", estilo: "border border-[var(--papel)]/30 text-[var(--papel)]", tamanho: TAXI.deslocamentos.length ? "lg:col-span-6" : "lg:col-span-12" },
  ];
  if (TAXI.deslocamentos.length) lista.push({ palavra: "Viagens", nome: "Viagens e deslocamentos agendados", estilo: "bg-[var(--grafite)] text-[var(--papel)]", tamanho: "lg:col-span-6" });
  return lista;
}

function Cartaz({ d, i }: { d: Destino; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], i % 2 ? ["-12%", "4%"] : ["4%", "-12%"]);
  return (
    <li ref={ref} className={`tx-cartaz relative flex min-h-[19rem] shrink-0 snap-start flex-col justify-between overflow-hidden p-6 max-lg:w-[82vw] max-lg:max-w-[420px] sm:p-8 ${d.estilo} ${d.tamanho}`}>
      <span className="tx-rotulo relative z-[1]">{String(i + 1).padStart(2, "0")}</span>
      <motion.span aria-hidden="true" style={{ x }} className="tx-display pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap text-[clamp(6rem,15vw,15rem)] !leading-none opacity-[0.95]">
        {d.palavra}
      </motion.span>
      <h3 className="relative z-[1] max-w-[18ch] text-[19px] font-semibold leading-snug">{d.nome}</h3>
    </li>
  );
}

function Destinos() {
  return (
    <section aria-labelledby="destinos-t" className={`${ESCURO} overflow-hidden`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="04">Experiências e destinos</Capitulo>
        </Reveal>
        <Linhas id="destinos-t" className={`${H2} mt-8`} linhas={["A vida acontece", "em muitos destinos."]} />
        <ul aria-label="Destinos" tabIndex={0} className="tx-trilho tx-foco -mx-5 mt-16 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-24 lg:grid lg:grid-cols-12 lg:overflow-visible lg:px-0 lg:pb-0">
          {destinos().map((d, i) => (
            <Cartaz key={d.palavra} d={d} i={i} />
          ))}
        </ul>
        <p className="tx-rotulo mt-4 text-[var(--cinza)] lg:hidden" aria-hidden="true">
          Deslize para ver mais →
        </p>
      </div>
    </section>
  );
}

// ───────────────────────────── 05 · Cases ─────────────────────────────

const CASE_VAZIO: Case = { titulo: "", historia: "", contexto: "", solucao: "", foto: null, depoimento: null };

function Cases() {
  const reais = TAXI.cases;
  const lista = [0, 1, 2].map((i) => reais[i] ?? null);
  const [ativo, setAtivo] = useState(0);
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const teclas = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (ativo + d + 3) % 3;
    setAtivo(n);
    abas.current[n]?.focus();
  };
  const c = lista[ativo] ?? CASE_VAZIO;
  const real = lista[ativo] !== null;
  const campos: [string, string | null][] = [
    ["História", real ? c.historia : null],
    ["Contexto do atendimento", real ? c.contexto : null],
    ["Solução oferecida", real ? c.solucao : null],
  ];
  return (
    <section aria-labelledby="cases-t" className={`${ESCURO} !bg-[var(--grafite)]`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="05">Histórias</Capitulo>
        </Reveal>
        <Linhas id="cases-t" className={`${H2} mt-8`} linhas={["Mais do que trajetos.", "Histórias de confiança."]} />
        {!reais.length && (
          <Reveal className="mt-8">
            <p className="max-w-[56ch] text-[17px] leading-relaxed text-[var(--papel)]/80">
              Este espaço recebe histórias reais de passageiros, publicadas somente com autorização por escrito.
            </p>
          </Reveal>
        )}
        <div role="tablist" aria-label="Histórias" className="mt-14 flex gap-2 border-b border-[var(--papel)]/20 lg:mt-20" onKeyDown={teclas}>
          {lista.map((_, i) => (
            <button
              key={i}
              ref={(el) => { abas.current[i] = el; }}
              role="tab"
              id={`case-aba-${i}`}
              aria-selected={ativo === i}
              aria-controls={`case-painel-${i}`}
              tabIndex={ativo === i ? 0 : -1}
              onClick={() => setAtivo(i)}
              className={`tx-foco relative min-h-12 px-4 text-[15px] font-semibold transition-colors ${ativo === i ? "text-[var(--papel)]" : "text-[var(--cinza)] hover:text-[var(--papel)]"}`}
            >
              Case {String(i + 1).padStart(2, "0")}
              {ativo === i && <motion.span layoutId="case-sublinhado" className="absolute inset-x-0 -bottom-px h-[3px] bg-[var(--sol)]" />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={ativo}
            role="tabpanel"
            id={`case-painel-${ativo}`}
            aria-labelledby={`case-aba-${ativo}`}
            tabIndex={0}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="tx-foco mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-5">
              <Quadro foto={c.foto} legenda="Fotografia autorizada" proporcao="aspect-[4/5]" sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
            <div className="lg:col-span-7">
              {!real && <Pendente>Espaço reservado · história a autorizar</Pendente>}
              <h3 className="tx-display mt-6 text-[clamp(2rem,4.4vw,3.8rem)]">{real ? c.titulo : "Título da história"}</h3>
              <dl className="mt-10 grid gap-7">
                {campos.map(([k, v]) => (
                  <div key={k} className="grid gap-2 border-t border-[var(--papel)]/15 pt-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="tx-rotulo text-[var(--sol)]">{k}</dt>
                    <dd className="text-[17px] leading-relaxed">
                      <Valor v={v} />
                    </dd>
                  </div>
                ))}
              </dl>
              <blockquote className="mt-10 border-l-[3px] border-[var(--sol)] pl-6">
                {real && c.depoimento ? (
                  <>
                    <p className="tx-display text-[clamp(1.5rem,2.6vw,2.2rem)] !normal-case !tracking-tight">“{c.depoimento.texto}”</p>
                    <footer className="tx-rotulo mt-4 text-[var(--cinza)]">{c.depoimento.autor}</footer>
                  </>
                ) : (
                  <p className="text-[17px] text-[var(--papel)]/75">Depoimento autorizado: a confirmar.</p>
                )}
              </blockquote>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ───────────────────────────── 06 · O veículo ─────────────────────────────

/** Silhueta genérica de um sedã, desenhada com a rolagem. Ilustração: não representa o carro real. */
const SILHUETA =
  "M40 196 L40 160 Q42 140 70 134 L190 118 Q232 80 290 66 Q360 52 470 56 Q560 60 620 104 L720 116 Q770 122 784 150 L790 196 M120 196 a44 44 0 1 1 88 0 M600 196 a44 44 0 1 1 88 0 M208 196 L600 196 M688 196 L790 196 M40 196 L120 196 M230 116 Q290 76 360 70 L372 116 Z M396 116 L392 68 Q480 66 552 104 L556 116 Z";

function Veiculo() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 30%"] });
  const traco = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });
  const v = TAXI.veiculo;
  const ficha: [string, ReactNode][] = [
    ["Modelo", <Valor key="m" v={v.modelo} />],
    ["Acesso ao veículo", <Valor key="a" v={v.acesso} />],
    ["Espaço disponível", <Valor key="e" v={v.espaco} />],
    [
      "Recursos de acessibilidade",
      v.recursos.length ? (
        <ul key="r" className="grid gap-2">
          {v.recursos.map((r) => (
            <li key={r.nome}>
              <strong className="font-semibold">{r.nome}.</strong> {r.detalhe}
            </li>
          ))}
        </ul>
      ) : (
        <Pendente key="r" />
      ),
    ],
  ];
  return (
    <section id="veiculo" aria-labelledby="veiculo-t" className={`${ESCURO} overflow-hidden`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="06">O veículo</Capitulo>
        </Reveal>
        <Linhas id="veiculo-t" className={`${H2} mt-8`} linhas={["Conheça o espaço", "da sua próxima viagem."]} />
        <div ref={ref} className="relative mt-14 lg:mt-20">
          <svg viewBox="0 0 830 250" className="w-full" aria-hidden="true">
            <motion.path d={SILHUETA} fill="none" stroke="var(--papel)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: traco }} />
            <motion.line x1="0" x2="830" y1="241" y2="241" stroke="var(--sol)" strokeWidth="3" style={{ pathLength: traco }} />
          </svg>
          <p className="tx-rotulo mt-3 text-[var(--cinza)]">Ilustração. As fotos do carro real entram abaixo.</p>
        </div>
        <ul className="tx-trilho -mx-5 mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0" aria-label="Fotos do veículo" tabIndex={0}>
          {[
            ["Vista externa", v.fotos.externa],
            ["Espaço interno", v.fotos.interna],
            ["Condições de acesso", v.fotos.acesso],
          ].map(([legenda, foto]) => (
            <li key={legenda as string} className="w-[78vw] max-w-[380px] shrink-0 snap-start lg:w-auto lg:max-w-none">
              <Quadro foto={foto as typeof v.fotos.externa} legenda={legenda as string} proporcao="aspect-[4/3]" sizes="(min-width: 1024px) 30vw, 80vw" />
            </li>
          ))}
        </ul>
        <dl className="mt-16 grid gap-0 border-t border-[var(--papel)]/20 lg:mt-24">
          {ficha.map(([k, val]) => (
            <Reveal key={k} className="grid gap-2 border-b border-[var(--papel)]/20 py-6 md:grid-cols-12 md:gap-8">
              <dt className="tx-rotulo text-[var(--sol)] md:col-span-4 md:pt-1.5">{k}</dt>
              <dd className="text-[19px] leading-relaxed md:col-span-8">{val}</dd>
            </Reveal>
          ))}
        </dl>
        <Reveal className="mt-10">
          <p className="max-w-[60ch] text-[17px] leading-relaxed text-[var(--papel)]/85">
            Tem alguma necessidade específica? Pergunte antes de agendar: a resposta vem com as condições reais do carro.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ───────────────────────────── 07 · Biografia ─────────────────────────────

function Biografia() {
  const b = TAXI.biografia;
  const campos: [string, string | null][] = [
    ["História", b.historia],
    ["Experiência", b.experiencia],
    ["Motivação", b.motivacao],
    ["Filosofia de atendimento", b.filosofia],
  ];
  return (
    <section aria-labelledby="bio-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="07" claro>
            O motorista
          </Capitulo>
        </Reveal>
        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Linhas id="bio-t" className={H2} linhas={["Quem está", "ao volante."]} />
            <Reveal className="mt-12 lg:mt-16">
              <Quadro foto={b.foto} legenda={TAXI.nome ? `${TAXI.nome}, motorista` : "Retrato do motorista"} proporcao="aspect-[4/5]" claro sizes="(min-width: 1024px) 45vw, 100vw" />
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-[clamp(10rem,22vw,20rem)]">
            <Reveal>
              <p className="tx-rotulo text-[var(--tinta-suave)]">Nome</p>
              <p className="tx-display mt-3 text-[clamp(2.2rem,4.4vw,3.8rem)]">{TAXI.nome ?? <Pendente claro>Nome a confirmar</Pendente>}</p>
            </Reveal>
            <dl className="mt-12 grid gap-8">
              {campos.map(([k, v]) => (
                <Reveal key={k}>
                  <dt className="tx-rotulo text-[var(--tinta-suave)]">{k}</dt>
                  <dd className="mt-2 text-[18px] leading-relaxed">
                    <Valor v={v} claro />
                  </dd>
                </Reveal>
              ))}
            </dl>
            {TAXI.credenciais.length > 0 && (
              <Reveal className="mt-10">
                <p className="tx-rotulo text-[var(--tinta-suave)]">Informações profissionais</p>
                <ul className="mt-3 grid gap-1.5 text-[17px]">
                  {TAXI.credenciais.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 08 · Área de atendimento ─────────────────────────────

function Area() {
  const base = TAXI.cidadeBase ? `${TAXI.cidadeBase}${TAXI.estado ? `, ${TAXI.estado}` : ""}` : null;
  return (
    <section aria-labelledby="area-t" className={`${ESCURO} overflow-hidden`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-6">
          <Reveal>
            <Capitulo n="08">Área de atendimento</Capitulo>
          </Reveal>
          <Linhas id="area-t" className={`${H2} mt-8`} linhas={["Para onde", "vamos?"]} />
          <dl className="mt-12 grid gap-8">
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Cidade-base</dt>
              <dd className="tx-display mt-3 text-[clamp(1.8rem,3.2vw,2.8rem)]">{base ?? <Pendente />}</dd>
            </Reveal>
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Regiões atendidas</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{TAXI.regioes.length ? TAXI.regioes.join(" · ") : <Pendente />}</dd>
            </Reveal>
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Outros deslocamentos</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{TAXI.deslocamentos.length ? TAXI.deslocamentos.join(" · ") : <Pendente />}</dd>
            </Reveal>
          </dl>
        </div>
        <div className="lg:col-span-6" aria-hidden="true">
          <div className="tx-radar relative mx-auto aspect-square w-full max-w-[560px]">
            {[1, 0.74, 0.48, 0.24].map((s) => (
              <span key={s} className="absolute rounded-full border border-[var(--papel)]/20" style={{ inset: `${(1 - s) * 50}%` }} />
            ))}
            <span className="tx-pulso absolute inset-[38%] rounded-full border-2 border-[var(--sol)]" />
            <span className="tx-pulso absolute inset-[38%] rounded-full border-2 border-[var(--sol)] [animation-delay:1.4s]" />
            <span className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 bg-[var(--sol)]" />
            <span className="absolute left-1/2 top-0 h-full w-px bg-[var(--papel)]/10" />
            <span className="absolute left-0 top-1/2 h-px w-full bg-[var(--papel)]/10" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 09 · Perguntas ─────────────────────────────

function perguntas(): { p: string; r: ReactNode }[] {
  const t = TAXI;
  const sim = (v: boolean | null, s: string, n: string) => (v === null ? "Ainda em confirmação. Pergunte no WhatsApp ao agendar." : v ? s : n);
  return [
    { p: "Como agendar?", r: "Pelo formulário desta página, que monta a mensagem e abre o WhatsApp, ou entrando em contato diretamente. Informe origem, destino, data, horário e o que precisa ser combinado." },
    { p: "Qual a antecedência necessária?", r: t.antecedencia ? `Recomenda-se agendar com ${t.antecedencia} de antecedência.` : "Ainda em confirmação. Quanto antes você agendar, mais fácil combinar os detalhes." },
    { p: "O veículo possui adaptações?", r: t.veiculo.recursos.length ? `Sim: ${t.veiculo.recursos.map((r) => r.nome.toLowerCase()).join(", ")}. Veja os detalhes na seção O veículo.` : "As condições do veículo ainda estão sendo confirmadas. Antes de agendar, pergunte o que você precisa saber: a resposta vem com as condições reais do carro." },
    { p: "É possível levar acompanhante?", r: sim(t.acompanhante, "Sim. Avise no agendamento para combinar o espaço.", "No momento, não.") },
    { p: "Quais regiões são atendidas?", r: t.regioes.length ? `${t.regioes.join(", ")}.` : "Ainda em confirmação. Informe seu trajeto no WhatsApp." },
    { p: "Quais formas de pagamento são aceitas?", r: t.pagamento.length ? `${t.pagamento.join(", ")}.` : "Ainda em confirmação. Pergunte no WhatsApp ao agendar." },
    { p: "É possível agendar corridas recorrentes?", r: sim(t.recorrente, "Sim. Trajetos frequentes podem ser combinados uma vez e mantidos na agenda.", "No momento, apenas corridas avulsas.") },
  ];
}

function Perguntas() {
  return (
    <section id="perguntas" aria-labelledby="faq-t" className={CLARO}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <Reveal>
            <Capitulo n="09" claro>
              Perguntas
            </Capitulo>
          </Reveal>
          <Linhas id="faq-t" className="tx-display mt-8 text-[clamp(2.4rem,3.6vw,3.6rem)]" linhas={["Perguntas", "frequentes."]} />
        </div>
        <div className="lg:col-span-8">
          {perguntas().map((q) => (
            <details key={q.p} className="tx-faq group border-b border-[var(--preto)]/20 first:border-t">
              <summary className="tx-foco flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(1.15rem,1.8vw,1.45rem)] font-semibold">
                {q.p}
                <span aria-hidden="true" className="tx-mais relative size-6 shrink-0" />
              </summary>
              <div className="tx-resposta">
                <p className="max-w-[60ch] pb-7 text-[18px] leading-relaxed text-[var(--tinta-suave)]">{q.r}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 10 · Agendar ─────────────────────────────

function Agendar() {
  return (
    <section id="agendar" aria-labelledby="agendar-t" className={`${ESCURO} relative overflow-hidden`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-5">
          <Reveal>
            <Capitulo n="10">Agendamento</Capitulo>
          </Reveal>
          <Linhas id="agendar-t" className={`${H2} mt-8`} linhas={["Seu próximo", "destino", "começa aqui."]} />
          <Reveal className="mt-8">
            <p className="max-w-[36ch] text-[19px] leading-relaxed text-[var(--papel)]/85">Conte o trajeto. O resto, a gente combina na conversa.</p>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7">
          <Formulario />
        </Reveal>
      </div>
    </section>
  );
}

// ───────────────────────────── Rodapé ─────────────────────────────

function Rodape() {
  const wa = linkWhatsapp(MENSAGEM_PADRAO);
  const tel = linkTelefone();
  const base = TAXI.cidadeBase ? `${TAXI.cidadeBase}${TAXI.estado ? `, ${TAXI.estado}` : ""}` : null;
  return (
    <footer className={`bg-[var(--preto)] text-[var(--papel)] ${PX} border-t border-[var(--papel)]/15 pb-28 pt-16 lg:pb-12`}>
      <div className={`${WRAP} grid gap-10 md:grid-cols-12`}>
        <div className="md:col-span-4">
          <Marca />
          <p className="mt-5 max-w-[30ch] text-[15px] leading-relaxed text-[var(--cinza)]">Transporte especializado para pessoas com deficiência e mobilidade reduzida.</p>
        </div>
        <dl className="grid gap-5 text-[15px] md:col-span-5 md:grid-cols-2">
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">Telefone</dt>
            <dd className="mt-1.5">{tel && TAXI.telefone ? <a className="tx-link tx-foco" href={tel}>{telefoneLegivel(TAXI.telefone)}</a> : <Pendente />}</dd>
          </div>
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">WhatsApp</dt>
            <dd className="mt-1.5">{wa && TAXI.whatsapp ? <a className="tx-link tx-foco" href={wa} target="_blank" rel="noopener noreferrer">{telefoneLegivel(TAXI.whatsapp)}</a> : <Pendente />}</dd>
          </div>
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">Localização</dt>
            <dd className="mt-1.5">{base ?? <Pendente />}</dd>
          </div>
          {TAXI.credenciais.length > 0 && (
            <div>
              <dt className="tx-rotulo text-[var(--cinza)]">Informações profissionais</dt>
              <dd className="mt-1.5">{TAXI.credenciais.join(" · ")}</dd>
            </div>
          )}
        </dl>
        <nav aria-label="Rodapé" className="md:col-span-3">
          <ul className="grid gap-1">
            {[...NAV, { href: "#agendar", rotulo: "Agendar" }].map((n) => (
              <li key={n.href}>
                <a href={n.href} className="tx-link tx-foco inline-flex min-h-11 items-center text-[15px]">
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/** CTA fixo no celular: aparece depois da abertura e some quando o formulário está na tela. */
function CtaFixo() {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const alvo = document.getElementById("agendar");
    let noForm = false;
    const io = alvo ? new IntersectionObserver(([e]) => { noForm = e.isIntersecting; atualiza(); }) : null;
    const atualiza = () => setVer(window.scrollY > window.innerHeight * 0.9 && !noForm);
    if (alvo && io) io.observe(alvo);
    window.addEventListener("scroll", atualiza, { passive: true });
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", atualiza);
    };
  }, []);
  return (
    <div className={`tx-cta-fixo fixed inset-x-3 bottom-3 z-40 lg:hidden ${ver ? "" : "pointer-events-none translate-y-[130%] opacity-0"}`} aria-hidden={!ver}>
      <a href="#agendar" tabIndex={ver ? 0 : -1} className="tx-acao w-full justify-between bg-[var(--sol)] text-[var(--preto)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
        <span>Agendar pelo WhatsApp</span>
        <span aria-hidden="true" className="tx-seta">
          →
        </span>
      </a>
    </div>
  );
}

export function SiteTaxi() {
  const { scrollYProgress } = useScroll();
  const progresso = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <MotionConfig reducedMotion="user">
      <div className="tx relative overflow-x-clip bg-[var(--preto)] text-[var(--papel)]">
        <a href="#conteudo" className="tx-pular">
          Pular para o conteúdo
        </a>
        <motion.div aria-hidden="true" style={{ scaleX: progresso }} className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-[var(--sol)]" />
        <Topo />
        <main id="conteudo" tabIndex={-1} className="outline-none">
          <Hero />
          <Manifesto />
          <Diferenciais />
          <ComoFunciona />
          <Destinos />
          <Cases />
          <Veiculo />
          <Biografia />
          <Area />
          <Perguntas />
          <Agendar />
        </main>
        <Rodape />
        <CtaFixo />
      </div>
    </MotionConfig>
  );
}
