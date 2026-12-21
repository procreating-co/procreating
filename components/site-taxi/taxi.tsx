"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { AREA, ARQUIVO, DEPOIMENTOS, EMPRESA, FOTOS, linkTelefone, linkWhatsapp, telefoneLegivel, type Foto } from "./config";
import { Estrada } from "./estrada";
import { Formulario } from "./formulario";
import { Acao, Capitulo, CLARO, EASE, ESCURO, H2, Linhas, PX, Reveal, WRAP } from "./primitivos";
import { Veiculo } from "./veiculo";
import "./taxi.css";

/**
 * Site da Exclusivo Táxi Cadeirante: capítulos numerados, do primeiro contato ao agendamento.
 * Direção de arte da prévia (preto editorial, off-white, amarelo pontual, tipografia suíça em caixa
 * alta). Todos os dados vêm de `config.ts`, extraídos do site oficial e das fotos do cliente.
 */

const NAV = [
  { href: "#frota", rotulo: "A frota" },
  { href: "#como-funciona", rotulo: "Como funciona" },
  { href: "#servicos", rotulo: "Serviços" },
  { href: "#veiculo", rotulo: "O veículo" },
  { href: "#perguntas", rotulo: "Perguntas" },
];

function Marca({ className = "h-7 sm:h-8" }: { className?: string }) {
  return <Image src="/images/site-taxi/logo-claro.png" alt={EMPRESA.nome} width={1577} height={283} className={`w-auto ${className}`} />;
}

// ───────────────────────────── 00 · Hero ─────────────────────────────

function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-t" data-palco className="tx-palco">
      <div className="tx-pin">
        <Estrada />
        <div className={`tx-hero ${PX}`}>
          <div className={`${WRAP} flex h-full flex-col`}>
            <div className="tx-entra flex items-center justify-between gap-4" style={{ ["--d" as string]: "0.15s" }}>
              <a href="#inicio" className="tx-foco" aria-label={`${EMPRESA.nome}, início`}>
                <Marca />
              </a>
              <a href={linkTelefone()} className="tx-link tx-foco hidden text-[15px] font-semibold text-[var(--papel)] sm:inline">
                {telefoneLegivel(EMPRESA.whatsapp)}
              </a>
            </div>
            <div className="mt-auto">
              <h1 id="hero-t" className="tx-entra tx-rotulo-h1 max-w-[30ch] text-[var(--sol)]" style={{ ["--d" as string]: "0.25s" }}>
                Táxi adaptado para cadeirantes em Porto Alegre.
              </h1>
              <p className="tx-display tx-h1 mt-5 lg:mt-6">
                {["Cada destino", "importa.", "Cada pessoa", "também."].map((l, i) => (
                  <span key={l} className="tx-linha">
                    <span className={`tx-sobe ${i === 3 ? "tx-grifo" : ""}`} style={{ ["--i" as string]: i }}>
                      {l}{" "}
                    </span>
                  </span>
                ))}
              </p>
              <div className="mt-7 grid gap-6 lg:mt-9 lg:grid-cols-12 lg:items-end">
                <p className="tx-entra tx-baixa max-w-[40ch] text-[17px] leading-snug text-[var(--papel)]/90 lg:col-span-5 lg:text-[20px]" style={{ ["--d" as string]: "1s" }}>
                  Transporte acessível com conforto, segurança e atendimento humanizado para você chegar aonde precisa.
                </p>
                <div className="tx-entra flex flex-col gap-3 sm:flex-row lg:col-span-7 lg:justify-end" style={{ ["--d" as string]: "1.15s" }}>
                  <Acao href={linkWhatsapp()} externo>
                    Agendar pelo WhatsApp
                  </Acao>
                  <Acao href="#frota" tipo="secundario" className="text-[var(--papel)]">
                    Conheça nosso serviço
                  </Acao>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 01 · A frota (com os diferenciais) ─────────────────────────────

const DIFERENCIAIS = [
  { n: "01", nome: "Veículos adaptados", texto: "Transporte de cadeirantes em veículos preparados para oferecer acessibilidade, conforto e segurança.", estilo: "bg-[var(--grafite)] lg:col-span-7 lg:row-span-2", grande: true },
  { n: "02", nome: "Embarque assistido", texto: "Os motoristas fazem o embarque e o desembarque com a cadeira de rodas, conforme as condições do atendimento.", estilo: "bg-[var(--papel)] text-[var(--preto)] lg:col-span-5" },
  { n: "03", nome: "Atendimento humanizado", texto: "Respeito, atenção e cuidado com as necessidades de cada passageiro.", estilo: "bg-[var(--sol)] text-[var(--preto)] lg:col-span-5" },
  { n: "04", nome: "Viagens programadas", texto: "Agendamentos para consultas, compromissos, passeios e deslocamentos de maior distância.", estilo: "border border-[var(--papel)]/25 lg:col-span-4" },
  { n: "05", nome: "Acompanhantes", texto: "Segundo a empresa, há espaço para até dois acompanhantes. Confirme a capacidade ao agendar.", estilo: "bg-[var(--grafite)] lg:col-span-8", grande: true },
  { n: "06", nome: "Cadeira de rodas disponível", texto: "Para quem não tem cadeira própria, a empresa pode disponibilizar uma, sujeito a confirmação no agendamento.", estilo: "border border-[var(--papel)]/25 lg:col-span-12" },
];

const FATOS = [
  ["Acesso", "Pela traseira, com rampa"],
  ["Viagem", "Na própria cadeira de rodas"],
  ["Embarque", "Feito pelos motoristas"],
  ["Estrutura", "Vistoria periódica, segundo a empresa"],
];

function Frota() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const entra = useTransform(scrollYProgress, [0, 0.35], ["inset(10% 6% 10% 6%)", "inset(0% 0% 0% 0%)"]);
  return (
    <section id="frota" aria-labelledby="frota-t" className={`${ESCURO} relative z-[1]`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="01">A frota</Capitulo>
        </Reveal>
        <Linhas id="frota-t" className={`${H2} mt-8`} linhas={["Uma frota pronta", "para cada trajeto."]} />
        <motion.div ref={ref} style={{ clipPath: entra }} className="relative mt-14 aspect-[4/3] overflow-hidden bg-[var(--grafite)] sm:aspect-[16/10] lg:mt-20 lg:aspect-[21/9]">
          <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
            <Image src={FOTOS.frota.src} alt={FOTOS.frota.alt} fill sizes="(min-width: 1320px) 1320px, 100vw" className="object-cover" />
          </motion.div>
        </motion.div>
        <p className="tx-rotulo mt-3 text-[var(--cinza)]">Veículos da frota, Porto Alegre</p>
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="max-w-[40ch] text-[19px] leading-relaxed lg:text-[21px]">
              Táxis identificados de Porto Alegre, adaptados para o transporte de cadeirantes, com conforto e segurança do embarque ao destino.
            </p>
            <a href="#veiculo" className="tx-link tx-foco mt-6 inline-flex min-h-11 items-center gap-2 text-[16px] font-semibold text-[var(--sol)]">
              Conheça o veículo por dentro <span aria-hidden="true">→</span>
            </a>
          </Reveal>
          <dl className="grid grid-cols-2 gap-px self-start bg-[var(--papel)]/15 lg:col-span-6 lg:col-start-7">
            {FATOS.map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.06} className="bg-[var(--preto)] p-5 sm:p-6">
                <dt className="tx-rotulo text-[var(--sol)]">{k}</dt>
                <dd className="mt-2 text-[17px] font-semibold leading-snug sm:text-[19px]">{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <ul aria-label="Diferenciais" className="mt-20 grid grid-cols-1 gap-3 lg:mt-28 lg:grid-cols-12">
          {DIFERENCIAIS.map((d, i) => (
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
                <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed opacity-90">{d.texto}</p>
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
  { n: "01", nome: "Entre em contato.", texto: "Fale com a equipe pelo WhatsApp e informe o serviço desejado." },
  { n: "02", nome: "Informe seu trajeto.", texto: "Compartilhe origem, destino, data, horário e as necessidades de embarque." },
  { n: "03", nome: "Receba as condições.", texto: "A equipe confirma a disponibilidade, as condições do transporte e o orçamento." },
  { n: "04", nome: "Confirme sua corrida.", texto: "Com os detalhes definidos, seu transporte fica programado." },
];

/** Exemplo ilustrativo: cada mensagem aparece a partir do passo indicado. */
const CONVERSA = [
  { passo: 0, de: "voce", texto: "Olá! Gostaria de agendar um transporte." },
  { passo: 1, de: "voce", texto: "Origem: [seu endereço]\nDestino: [hospital ou clínica]\nData e horário: [quando]\nAcompanhantes: 1\nEmbarque: há escada na saída do prédio." },
  { passo: 2, de: "equipe", texto: "Temos disponibilidade nesse horário. Seguem as condições do transporte e o orçamento, com o apoio na escada." },
  { passo: 3, de: "voce", texto: "Combinado, pode confirmar." },
  { passo: 3, de: "equipe", texto: "Corrida programada. Até lá!" },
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
          <Capitulo n="02" claro>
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
              <div className="mx-auto max-w-[360px] border-[10px] border-[var(--preto)] bg-[#e9e5da] p-4 pb-6" aria-label="Exemplo ilustrativo de conversa de agendamento" role="img">
                <p className="tx-rotulo mb-4 text-center text-[var(--tinta-suave)]">Exemplo de conversa</p>
                <div className="flex min-h-[24rem] flex-col justify-end gap-2.5">
                  <AnimatePresence initial={false}>
                    {CONVERSA.filter((m) => m.passo <= ativo).map((m) => (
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
              <p className="mx-auto mt-4 max-w-[360px] text-[14px] leading-snug text-[var(--tinta-suave)]">A corrida só fica confirmada depois da resposta da equipe com disponibilidade e orçamento.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 04 · Serviços e destinos ─────────────────────────────

type Servico = { palavra: string; nome: string; texto?: string; estilo: string; largura: string; foto?: Foto; legenda?: string };

const SERVICOS: Servico[] = [
  { palavra: "Consultas", nome: "Consultas médicas", estilo: "bg-[var(--sol)] text-[var(--preto)]", largura: "w-[82vw] sm:w-[30rem]" },
  { palavra: "Exames", nome: "Exames e procedimentos", estilo: "bg-[var(--grafite)] text-[var(--papel)]", largura: "w-[72vw] sm:w-[22rem]" },
  { palavra: "Radioterapia", nome: "Radioterapia", texto: "Deslocamentos frequentes, combinados com a equipe.", estilo: "bg-[var(--papel)] text-[var(--preto)]", largura: "w-[82vw] sm:w-[28rem]" },
  { palavra: "Serra", nome: "Viagens para a Serra Gaúcha", estilo: "text-[var(--papel)]", largura: "w-[78vw] sm:w-[24rem]", foto: ARQUIVO.gramado, legenda: "Arquivo de viagens · veículo anterior" },
  { palavra: "INSS", nome: "Perícias do INSS", estilo: "border border-[var(--papel)]/30 text-[var(--papel)]", largura: "w-[72vw] sm:w-[22rem]" },
  { palavra: "Prova de vida", nome: "Prova de vida bancária", estilo: "bg-[var(--grafite)] text-[var(--papel)]", largura: "w-[82vw] sm:w-[30rem]" },
  { palavra: "Hospitais", nome: "Hospitais e clínicas", texto: "Inclusive clínicas geriátricas da Grande Porto Alegre, atendidas pela empresa.", estilo: "bg-[var(--sol)] text-[var(--preto)]", largura: "w-[78vw] sm:w-[26rem]" },
  { palavra: "Passeios", nome: "Passeios e eventos", estilo: "text-[var(--papel)]", largura: "w-[78vw] sm:w-[24rem]", foto: ARQUIVO.natal, legenda: "Arquivo de viagens · veículo anterior" },
  { palavra: "Litoral", nome: "Viagens para o litoral", texto: "Com agendamento de dia e horário.", estilo: "bg-[var(--papel)] text-[var(--preto)]", largura: "w-[82vw] sm:w-[28rem]" },
  { palavra: "E mais", nome: "Outros compromissos programados", estilo: "text-[var(--papel)]", largura: "w-[82vw] sm:w-[30rem]", foto: ARQUIVO.rioPardo, legenda: "Arquivo · Rio Pardo (RS), veículo anterior" },
];

function Cartaz({ s, i }: { s: Servico; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], i % 2 ? ["-12%", "4%"] : ["4%", "-12%"]);
  return (
    <li ref={ref} className={`tx-cartaz group relative flex h-[26rem] shrink-0 snap-start flex-col justify-between overflow-hidden p-6 sm:h-[30rem] sm:p-8 ${s.estilo} ${s.largura} ${s.foto ? "bg-[var(--grafite)]" : ""}`}>
      {s.foto && (
        <>
          <Image src={s.foto.src} alt={s.foto.alt} fill sizes="(min-width: 640px) 24rem, 80vw" className="tx-foto object-cover group-hover:scale-[1.04]" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--preto)]/90 via-[var(--preto)]/10 to-[var(--preto)]/40" />
        </>
      )}
      <span className="tx-rotulo relative z-[1]">{String(i + 1).padStart(2, "0")}</span>
      {!s.foto && (
        <motion.span aria-hidden="true" style={{ x }} className="tx-display pointer-events-none absolute left-5 top-[42%] -translate-y-1/2 whitespace-nowrap text-[clamp(3.4rem,6.6vw,6.4rem)] !leading-none opacity-[0.95] sm:left-7">
          {s.palavra}
        </motion.span>
      )}
      <div className="relative z-[1]">
        <h3 className="max-w-[20ch] text-[21px] font-semibold leading-snug">{s.nome}</h3>
        {s.texto && <p className="mt-2 max-w-[34ch] text-[15px] leading-snug opacity-85">{s.texto}</p>}
        {s.legenda && <p className="tx-rotulo mt-3 !text-[10px] opacity-75">{s.legenda}</p>}
      </div>
    </li>
  );
}

function Servicos() {
  const trilho = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: trilho });
  const passo = (d: number) => trilho.current?.scrollBy({ left: d * Math.min(480, trilho.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section id="servicos" aria-labelledby="servicos-t" className={`${ESCURO} overflow-hidden`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="03">Serviços e destinos</Capitulo>
        </Reveal>
        <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Linhas id="servicos-t" className={H2} linhas={["A vida acontece", "em muitos destinos."]} />
          <div className="flex gap-2">
            <button type="button" onClick={() => passo(-1)} aria-label="Serviços anteriores" className="tx-foco grid size-14 place-items-center border border-[var(--papel)]/40 text-[22px] transition-colors hover:bg-[var(--papel)] hover:text-[var(--preto)]">
              ←
            </button>
            <button type="button" onClick={() => passo(1)} aria-label="Próximos serviços" className="tx-foco grid size-14 place-items-center bg-[var(--sol)] text-[22px] text-[var(--preto)] transition-transform hover:-translate-y-0.5">
              →
            </button>
          </div>
        </div>
      </div>
      <ul ref={trilho} aria-label="Serviços" tabIndex={0} className="tx-trilho tx-foco mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-5 sm:px-8 lg:mt-20 lg:px-[max(3rem,calc((100vw-1320px)/2))] lg:scroll-px-[max(3rem,calc((100vw-1320px)/2))]">
        {SERVICOS.map((s, i) => (
          <Cartaz key={s.nome} s={s} i={i} />
        ))}
      </ul>
      <div className={`${WRAP} mt-4`}>
        <div aria-hidden="true" className="h-[3px] bg-[var(--papel)]/15">
          <motion.div className="h-full origin-left bg-[var(--sol)]" style={{ scaleX: scrollXProgress }} />
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 05 · Depoimentos ─────────────────────────────

function Depoimentos() {
  const [ativo, setAtivo] = useState(0);
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const total = DEPOIMENTOS.length;
  const ir = (n: number, foco = false) => {
    const alvo = (n + total) % total;
    setAtivo(alvo);
    if (foco) abas.current[alvo]?.focus();
  };
  const teclas = (e: KeyboardEvent) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    ir(ativo + d, true);
  };
  const d = DEPOIMENTOS[ativo];
  return (
    <section aria-labelledby="dep-t" className={`${ESCURO} !bg-[var(--grafite)]`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="04">Depoimentos</Capitulo>
        </Reveal>
        <Linhas id="dep-t" className={`${H2} mt-8`} linhas={["Mais do que trajetos.", "Histórias de confiança."]} />
        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div role="tablist" aria-label="Quem avaliou" aria-orientation="vertical" onKeyDown={teclas} className="tx-trilho -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-[var(--papel)]/15 lg:px-0">
            {DEPOIMENTOS.map((x, i) => (
              <button
                key={x.autor}
                ref={(el) => { abas.current[i] = el; }}
                role="tab"
                id={`dep-aba-${i}`}
                aria-selected={ativo === i}
                aria-controls="dep-painel"
                tabIndex={ativo === i ? 0 : -1}
                onClick={() => setAtivo(i)}
                className={`tx-foco relative flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap border px-4 text-left text-[15px] font-semibold transition-colors lg:min-h-14 lg:border-0 lg:border-b lg:border-[var(--papel)]/15 lg:px-0 ${ativo === i ? "border-[var(--sol)] text-[var(--papel)]" : "border-[var(--papel)]/20 text-[var(--cinza)] hover:text-[var(--papel)]"}`}
              >
                {ativo === i && <motion.span layoutId="dep-marca" aria-hidden="true" className="absolute -left-0 top-1/2 hidden h-6 w-[3px] -translate-y-1/2 bg-[var(--sol)] lg:block" />}
                <span className="tx-rotulo text-[var(--sol)] lg:pl-4">{String(i + 1).padStart(2, "0")}</span>
                {x.autor}
              </button>
            ))}
          </div>
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.figure
                key={ativo}
                id="dep-painel"
                role="tabpanel"
                aria-labelledby={`dep-aba-${ativo}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="m-0"
              >
                <p className="tx-rotulo text-[var(--sol)]">{d.tema}</p>
                <span aria-hidden="true" className="tx-display mt-4 block text-[clamp(5rem,10vw,8rem)] !leading-[0.6] text-[var(--sol)]">
                  “
                </span>
                <blockquote className="m-0">
                  <p className="text-[clamp(1.6rem,3.2vw,2.7rem)] font-semibold leading-[1.15] tracking-[-0.02em]">{d.texto}</p>
                </blockquote>
                <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--papel)]/15 pt-5">
                  <span className="text-[17px] font-semibold">{d.autor}</span>
                  <span className="tx-rotulo text-[var(--cinza)]">Avaliação no Google</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => ir(ativo - 1)} aria-label="Depoimento anterior" className="tx-foco grid size-12 place-items-center border border-[var(--papel)]/40 text-[20px] transition-colors hover:bg-[var(--papel)] hover:text-[var(--preto)]">
                  ←
                </button>
                <button type="button" onClick={() => ir(ativo + 1)} aria-label="Próximo depoimento" className="tx-foco grid size-12 place-items-center border border-[var(--papel)]/40 text-[20px] transition-colors hover:bg-[var(--papel)] hover:text-[var(--preto)]">
                  →
                </button>
                <span className="tx-rotulo ml-3 text-[var(--cinza)]" aria-live="polite">
                  {String(ativo + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
              </div>
              <a href={EMPRESA.depoimentosFonte} target="_blank" rel="noopener noreferrer" className="tx-link tx-foco text-[14px] text-[var(--papel)]/80">
                Ver todas as avaliações no site da empresa ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 07 · Empresa ─────────────────────────────

const VALORES = ["Hombridade", "Compromisso", "Qualidade", "Pontualidade", "Empatia", "Segurança"];

function Empresa() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section aria-labelledby="empresa-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="06" claro>
            A empresa
          </Capitulo>
        </Reveal>
        <Linhas id="empresa-t" className={`${H2} mt-8`} linhas={["Pessoas que", "cuidam de pessoas."]} />
        <div ref={ref} className="relative mt-14 aspect-[16/10] overflow-hidden bg-[#e7e3d8] lg:mt-20 lg:aspect-[21/9]">
          <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
            <Image src={FOTOS.patio.src} alt={FOTOS.patio.alt} fill sizes="(min-width: 1320px) 1320px, 100vw" className="object-cover" />
          </motion.div>
        </div>
        <p className="tx-rotulo mt-3 text-[var(--tinta-suave)]">Veículos da frota, Porto Alegre</p>
        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-6">
            <p className="max-w-[48ch] text-[19px] leading-relaxed lg:text-[21px]">
              Desde {EMPRESA.desde}, a Exclusivo Táxi Cadeirante leva cadeirantes e pessoas com mobilidade reduzida aos seus compromissos em Porto Alegre e pelo Rio Grande do Sul.
            </p>
            <p className="mt-5 max-w-[48ch] text-[18px] leading-relaxed text-[var(--tinta-suave)]">
              São motoristas preparados para o embarque e o desembarque com a cadeira de rodas, atendimentos programados e previamente combinados, e o cuidado de quem também transporta os passageiros de clínicas geriátricas da Grande Porto Alegre.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
            <p className="tx-rotulo text-[var(--tinta-suave)]">Missão</p>
            <p className="mt-3 text-[18px] leading-relaxed">Transportar cadeirantes com conforto e segurança, promovendo a inclusão dos passageiros e de seus acompanhantes.</p>
            <p className="tx-rotulo mt-10 text-[var(--tinta-suave)]">Valores</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {VALORES.map((v) => (
                <li key={v} className="border border-[var(--preto)]/30 px-3.5 py-2 text-[15px] font-semibold">
                  {v}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 08 · Área de atendimento ─────────────────────────────

function Area() {
  const aneis = [
    { s: 0.3, rotulo: "Porto Alegre", pos: "left-1/2 top-[35%] -translate-x-1/2" },
    { s: 0.56, rotulo: "Região Metropolitana", pos: "left-1/2 top-[22%] -translate-x-1/2" },
    { s: 0.8, rotulo: "Serra Gaúcha", pos: "right-[4%] top-[18%]" },
    { s: 0.8, rotulo: "Litoral Norte", pos: "right-[2%] bottom-[22%]" },
    { s: 1, rotulo: "Outros municípios do RS", pos: "left-[0%] bottom-[6%]" },
  ];
  return (
    <section aria-labelledby="area-t" className={`${ESCURO} overflow-hidden`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-6">
          <Reveal>
            <Capitulo n="07">Área de atendimento</Capitulo>
          </Reveal>
          <Linhas id="area-t" className={`${H2} mt-8 !text-[clamp(2.4rem,6.4vw,5.6rem)]`} linhas={["De Porto Alegre", "para onde você", "precisa chegar."]} />
          <dl className="mt-12 grid gap-8">
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Base</dt>
              <dd className="tx-display mt-3 text-[clamp(1.6rem,2.8vw,2.4rem)]">{AREA.base}</dd>
            </Reveal>
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Atendimento principal</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{AREA.principal.join(" e ")}</dd>
            </Reveal>
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Viagens programadas</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{AREA.programadas.join(" · ")}</dd>
            </Reveal>
          </dl>
          <Reveal className="mt-8">
            <p className="max-w-[48ch] text-[15px] leading-relaxed text-[var(--papel)]/75">Viagens de maior distância dependem de programação prévia e de disponibilidade.</p>
          </Reveal>
        </div>
        <div className="lg:col-span-6" aria-hidden="true">
          <div className="tx-radar relative mx-auto aspect-square w-full max-w-[560px]">
            {[1, 0.8, 0.56, 0.3].map((s) => (
              <span key={s} className="absolute rounded-full border border-[var(--papel)]/20" style={{ inset: `${(1 - s) * 50}%` }} />
            ))}
            <span className="tx-pulso absolute inset-[44%] rounded-full border-2 border-[var(--sol)]" />
            <span className="tx-pulso absolute inset-[44%] rounded-full border-2 border-[var(--sol)] [animation-delay:1.4s]" />
            <span className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 bg-[var(--sol)]" />
            <span className="absolute left-1/2 top-0 h-full w-px bg-[var(--papel)]/10" />
            <span className="absolute left-0 top-1/2 h-px w-full bg-[var(--papel)]/10" />
            {aneis.map((a, i) => (
              <span key={a.rotulo} className={`tx-rotulo absolute whitespace-nowrap bg-[var(--preto)] px-2 py-1 !text-[10px] sm:!text-[12px] ${i === 0 ? "text-[var(--sol)]" : "text-[var(--papel)]/80"} ${a.pos}`}>
                {a.rotulo}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 09 · Perguntas ─────────────────────────────

const PERGUNTAS: { p: string; r: ReactNode }[] = [
  { p: "Como funciona o transporte?", r: "O passageiro entra no veículo pela rampa traseira e viaja sentado na própria cadeira de rodas. O embarque e o desembarque com a cadeira são feitos pelos motoristas." },
  { p: "Posso levar acompanhantes?", r: "Segundo a empresa, há dois lugares para acompanhantes: um ao lado do cadeirante e outro ao lado do motorista. Confirme a capacidade no agendamento." },
  { p: "Como é calculado o valor?", r: "O orçamento é informado no agendamento e considera a distância do trajeto e as necessidades do atendimento, como subir ou descer escadas e a espera do veículo para o retorno." },
  { p: "Vocês disponibilizam cadeira de rodas?", r: "Sim, a empresa pode disponibilizar uma cadeira de rodas para quem não tem a sua. Confirme a disponibilidade ao agendar." },
  { p: "Como funciona o retorno?", r: "Como não dá para saber quanto tempo dura uma consulta, você avisa pelo WhatsApp quando estiver pronto para voltar e a equipe organiza o transporte de retorno, conforme a disponibilidade." },
  { p: "Fazem viagens para a praia?", r: "Sim, mediante agendamento do dia e do horário." },
  { p: "Fazem viagens para a Serra?", r: "Sim, mediante agendamento do dia e do horário." },
  { p: "Quais as formas de pagamento?", r: `${EMPRESA.pagamento.slice(0, -1).join(", ")} e ${EMPRESA.pagamento.at(-1)?.toLowerCase()}.` },
  { p: "Vocês ajudam em escadas?", r: "Sim, para subir e para descer, mediante aviso prévio. A execução depende da avaliação das condições do local e da segurança do procedimento." },
  {
    p: "Como posso agendar?",
    r: (
      <>
        Pelo WhatsApp{" "}
        <a href={linkWhatsapp()} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--preto)] underline decoration-2 underline-offset-4">
          {telefoneLegivel(EMPRESA.whatsapp)}
        </a>{" "}
        ou pelo formulário desta página, informando origem, destino, data, horário e as necessidades do embarque para receber o orçamento.
      </>
    ),
  },
];

function Perguntas() {
  return (
    <section id="perguntas" aria-labelledby="faq-t" className={CLARO}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <Reveal>
            <Capitulo n="08" claro>
              Perguntas
            </Capitulo>
          </Reveal>
          <Linhas id="faq-t" className="tx-display mt-8 text-[clamp(2.4rem,3.6vw,3.6rem)]" linhas={["Perguntas", "frequentes."]} />
        </div>
        <div className="lg:col-span-8">
          {PERGUNTAS.map((q, i) => (
            <details key={q.p} className="tx-faq group border-b border-[var(--preto)]/20 first:border-t">
              <summary className="tx-foco flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(1.15rem,1.8vw,1.45rem)] font-semibold">
                <span>
                  <span className="tx-rotulo mr-4 text-[var(--tinta-suave)]">{String(i + 1).padStart(2, "0")}</span>
                  {q.p}
                </span>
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
            <Capitulo n="09">Agendamento</Capitulo>
          </Reveal>
          <Linhas id="agendar-t" className={`${H2} mt-8`} linhas={["Seu próximo", "destino", "começa aqui."]} />
          <Reveal className="mt-8">
            <p className="max-w-[36ch] text-[19px] leading-relaxed text-[var(--papel)]/85">Conte o trajeto. A equipe responde com disponibilidade, condições e orçamento.</p>
          </Reveal>
          <Reveal className="mt-10">
            <dl className="grid gap-5 border-t border-[var(--papel)]/20 pt-6 text-[16px]">
              <div>
                <dt className="tx-rotulo text-[var(--sol)]">WhatsApp</dt>
                <dd className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
                  <a className="tx-link tx-foco" href={linkWhatsapp()} target="_blank" rel="noopener noreferrer">
                    {telefoneLegivel(EMPRESA.whatsapp)}
                  </a>
                  <a className="tx-link tx-foco" href={linkWhatsapp(undefined, EMPRESA.whatsapp2)} target="_blank" rel="noopener noreferrer">
                    {telefoneLegivel(EMPRESA.whatsapp2)}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="tx-rotulo text-[var(--sol)]">Horários</dt>
                {EMPRESA.horarios.map((h) => (
                  <dd key={h.dias} className="mt-1.5">
                    {h.dias}: {h.como.toLowerCase()}
                  </dd>
                ))}
              </div>
            </dl>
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
  const e = EMPRESA.endereco;
  return (
    <footer className={`bg-[var(--preto)] text-[var(--papel)] ${PX} border-t border-[var(--papel)]/15 pb-28 pt-16 lg:pb-12`}>
      <div className={`${WRAP} grid gap-10 md:grid-cols-12`}>
        <div className="md:col-span-4">
          <Marca className="h-8" />
          <p className="mt-5 max-w-[32ch] text-[15px] leading-relaxed text-[var(--cinza)]">Táxi adaptado para cadeirantes e pessoas com mobilidade reduzida em Porto Alegre e região, desde {EMPRESA.desde}.</p>
          <ul className="mt-5 flex gap-4 text-[15px]">
            <li>
              <a className="tx-link tx-foco" href={EMPRESA.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a className="tx-link tx-foco" href={EMPRESA.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
          </ul>
        </div>
        <dl className="grid gap-5 text-[15px] md:col-span-5 md:grid-cols-2">
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">WhatsApp e telefone</dt>
            <dd className="mt-1.5 grid gap-1">
              <a className="tx-link tx-foco justify-self-start" href={linkWhatsapp()} target="_blank" rel="noopener noreferrer">
                {telefoneLegivel(EMPRESA.whatsapp)}
              </a>
              <a className="tx-link tx-foco justify-self-start" href={linkWhatsapp(undefined, EMPRESA.whatsapp2)} target="_blank" rel="noopener noreferrer">
                {telefoneLegivel(EMPRESA.whatsapp2)}
              </a>
            </dd>
          </div>
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">E-mail</dt>
            <dd className="mt-1.5 break-all">
              <a className="tx-link tx-foco" href={`mailto:${EMPRESA.email}`}>
                {EMPRESA.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">Endereço</dt>
            <dd className="mt-1.5 not-italic">
              {e.rua} · {e.bairro}
              <br />
              {e.cidade}/{e.uf} · CEP {e.cep}
            </dd>
          </div>
          <div>
            <dt className="tx-rotulo text-[var(--cinza)]">Atendimento</dt>
            {EMPRESA.horarios.map((h) => (
              <dd key={h.dias} className="mt-1.5">
                {h.dias}: {h.como.toLowerCase()}
              </dd>
            ))}
          </div>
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
      <div className={`${WRAP} mt-14 flex flex-col gap-3 border-t border-[var(--papel)]/15 pt-6 text-[13px] text-[var(--cinza)] sm:flex-row sm:justify-between`}>
        <p suppressHydrationWarning>© {new Date().getFullYear()} {EMPRESA.nome}</p>
        <a className="tx-link tx-foco self-start" href={EMPRESA.privacidade} target="_blank" rel="noopener noreferrer">
          Política de Privacidade e Proteção de Dados
        </a>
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
    <div className={`tx-cta-fixo fixed bottom-3 right-3 z-40 lg:hidden ${ver ? "" : "pointer-events-none translate-y-[130%] opacity-0"}`} aria-hidden={!ver}>
      <a href={linkWhatsapp()} target="_blank" rel="noopener noreferrer" tabIndex={ver ? 0 : -1} className="tx-acao tx-acao-p bg-[var(--sol)] text-[var(--preto)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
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
        <main id="conteudo" tabIndex={-1} className="outline-none">
          <Hero />
          <Frota />
          <ComoFunciona />
          <Servicos />
          <Depoimentos />
          <Veiculo />
          <Empresa />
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
