"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { AREA, A_BORDO, ARQUIVO, DEPOIMENTOS, EMPRESA, FOTOS, linkTelefone, linkWhatsapp, telefoneLegivel, type Foto } from "./config";
import { Estrada } from "./estrada";
import { Formulario } from "./formulario";
import { Galeria } from "./galeria";
import { Abertura, Acao, CLARO, EASE, ESCURO, PX, Reveal, WRAP } from "./primitivos";
import { Veiculo } from "./veiculo";
import "./taxi.css";

/**
 * Site da Exclusivo Táxi Cadeirante. Ordem: veículo, destinos, como agendar, provas de confiança,
 * fotos e história. Direção de arte da prévia (preto editorial, off-white, amarelo pontual,
 * tipografia suíça). Todos os dados vêm de `config.ts`, extraídos do site oficial e das fotos do cliente.
 */

const NAV = [
  { href: "#veiculo", rotulo: "Nossa frota" },
  { href: "#destinos", rotulo: "Para onde vamos" },
  { href: "#como-funciona", rotulo: "Como funciona" },
  { href: "#galeria", rotulo: "Galeria" },
  { href: "#perguntas", rotulo: "Perguntas" },
];

function Marca({ className = "h-7 sm:h-8" }: { className?: string }) {
  return <Image src="/images/site-taxi/logo-claro.png" alt={EMPRESA.nome} width={1577} height={283} className={`w-auto ${className}`} />;
}

// ───────────────────────────── Hero ─────────────────────────────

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
              <p className="tx-entra tx-rotulo text-[var(--sol)]" style={{ ["--d" as string]: "0.25s" }}>
                <span className="block">Exclusivo Táxi Cadeirante</span>
                <span className="mt-1 block text-[var(--papel)]/70">Porto Alegre · Desde {EMPRESA.desde}</span>
              </p>
              <h1 id="hero-t" className="tx-display tx-h1 mt-5 lg:mt-6">
                {["Sua mobilidade", "em boas mãos."].map((l, i) => (
                  <span key={l} className="tx-linha">
                    <span className={`tx-sobe ${i === 1 ? "tx-grifo" : ""}`} style={{ ["--i" as string]: i }}>
                      {l}{" "}
                    </span>
                  </span>
                ))}
              </h1>
              <div className="mt-6 grid gap-6 lg:mt-9 lg:grid-cols-12 lg:items-end">
                <h2 className="tx-entra max-w-[44ch] text-[17px] font-normal leading-snug text-[var(--papel)]/90 lg:col-span-6 lg:text-[21px]" style={{ ["--d" as string]: "0.9s" }}>
                  Transporte adaptado, atendimento especializado e respeito às necessidades de cada passageiro.
                </h2>
                <div className="tx-entra flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end" style={{ ["--d" as string]: "1.05s" }}>
                  <Acao href={linkWhatsapp()} externo>
                    Agendar meu transporte
                  </Acao>
                  <Acao href="#veiculo" tipo="secundario" className="text-[var(--papel)]">
                    Conheça a frota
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

// ───────────────────────────── 02 · Para onde vamos ─────────────────────────────

type Destino = { n: string; nome: string; texto: string; largura: string; foto?: Foto; legenda?: string; palavra?: string };

const DESTINOS: Destino[] = [
  { n: "01", nome: "Consultas e exames", texto: "Transporte programado para consultas e exames.", largura: "w-[84vw] sm:w-[34rem]", foto: A_BORDO.cabine, legenda: "A bordo da frota atual" },
  { n: "02", nome: "Hospitais e tratamentos", texto: "Deslocamentos para hospitais, clínicas e tratamentos recorrentes.", largura: "w-[78vw] sm:w-[26rem]", foto: FOTOS.lateral, legenda: "Frota atual" },
  { n: "03", nome: "Compromissos do dia a dia", texto: "Bancos, perícias, compromissos pessoais e outros deslocamentos.", largura: "w-[84vw] sm:w-[34rem]", foto: A_BORDO.dupla, legenda: "A bordo da frota atual" },
  { n: "04", nome: "Passeios e eventos", texto: "Mais acessibilidade para aproveitar momentos especiais.", largura: "w-[78vw] sm:w-[26rem]", foto: ARQUIVO.natal, legenda: "Arquivo · veículo anterior" },
  { n: "05", nome: "Viagens para a Serra", texto: "Deslocamentos programados para destinos da Serra Gaúcha.", largura: "w-[78vw] sm:w-[26rem]", foto: ARQUIVO.gramado, legenda: "Arquivo · veículo anterior" },
  { n: "06", nome: "Viagens para o Litoral", texto: "Transporte para viagens e passeios no litoral, conforme agendamento.", largura: "w-[84vw] sm:w-[30rem]", palavra: "Litoral" },
];

function CartaoDestino({ d, i }: { d: Destino; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const escala = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.02, 1.1]);
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-14%"]);
  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.07, ease: EASE }}
      className={`group relative flex h-[30rem] shrink-0 snap-start flex-col justify-between overflow-hidden p-6 sm:h-[36rem] sm:p-8 ${d.largura} ${d.foto ? "bg-[var(--grafite)] text-[var(--papel)]" : "bg-[var(--sol)] text-[var(--preto)]"}`}
    >
      {d.foto ? (
        <>
          <motion.div style={{ scale: escala }} className="absolute inset-0">
            <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width: 640px) 34rem, 85vw" className="object-cover transition-[filter] duration-700 group-hover:brightness-110" />
          </motion.div>
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--preto)]/90 via-[var(--preto)]/15 to-[var(--preto)]/45" />
        </>
      ) : (
        <motion.span aria-hidden="true" style={{ x }} className="tx-display pointer-events-none absolute left-5 top-[40%] -translate-y-1/2 whitespace-nowrap text-[clamp(4rem,9vw,8.5rem)] !leading-none sm:left-7">
          {d.palavra}
        </motion.span>
      )}
      <span className="tx-rotulo relative z-[1]">{d.n}</span>
      <div className="relative z-[1]">
        <h3 className="tx-display text-[clamp(1.6rem,2.6vw,2.3rem)]">{d.nome}</h3>
        <p className="mt-3 max-w-[34ch] text-[16px] leading-snug opacity-90">{d.texto}</p>
        {d.legenda && <p className="tx-rotulo mt-4 !text-[10px] opacity-70">{d.legenda}</p>}
      </div>
    </motion.li>
  );
}

function Destinos() {
  const trilho = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: trilho });
  const passo = (d: number) => trilho.current?.scrollBy({ left: d * Math.min(520, trilho.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section id="destinos" aria-labelledby="destinos-t" className={`${CLARO} overflow-hidden`}>
      <div className={WRAP}>
        <Abertura n="02" rotulo="Para onde vamos?" id="destinos-t" claro linhas={["Para onde", "vamos?"]} texto="De compromissos importantes a novos lugares. Estamos aqui para acompanhar você." />
      </div>
      <ul ref={trilho} aria-label="Destinos e serviços" tabIndex={0} className="tx-trilho tx-foco mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-5 sm:px-8 lg:mt-20 lg:px-[max(3rem,calc((100vw-1320px)/2))] lg:scroll-px-[max(3rem,calc((100vw-1320px)/2))]">
        {DESTINOS.map((d, i) => (
          <CartaoDestino key={d.n} d={d} i={i} />
        ))}
      </ul>
      <div className={`${WRAP} mt-6 flex flex-wrap items-center justify-between gap-6`}>
        <div className="flex flex-1 items-center gap-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => passo(-1)} aria-label="Destinos anteriores" className="tx-foco grid size-12 place-items-center border border-[var(--preto)]/40 text-[20px] transition-colors hover:bg-[var(--preto)] hover:text-[var(--papel)]">
              ←
            </button>
            <button type="button" onClick={() => passo(1)} aria-label="Próximos destinos" className="tx-foco grid size-12 place-items-center bg-[var(--preto)] text-[20px] text-[var(--papel)]">
              →
            </button>
          </div>
          <div aria-hidden="true" className="hidden h-[3px] max-w-[18rem] flex-1 bg-[var(--preto)]/15 sm:block">
            <motion.div className="h-full origin-left bg-[var(--preto)]" style={{ scaleX: scrollXProgress }} />
          </div>
        </div>
        <Acao href={linkWhatsapp("Olá! Gostaria de consultar um destino.")} externo tipo="escuro">
          Consultar meu destino
        </Acao>
      </div>
    </section>
  );
}

// ───────────────────────────── 03 · Como funciona ─────────────────────────────

const PASSOS = [
  { n: "01", nome: "Conte para onde vamos.", texto: "Informe origem, destino, data e horário." },
  { n: "02", nome: "Alinhamos os detalhes.", texto: "Nossa equipe verifica as necessidades do transporte, a disponibilidade e o orçamento." },
  { n: "03", nome: "Confirme e viaje.", texto: "Com tudo combinado, seu transporte fica programado." },
];

/** Exemplo ilustrativo: cada mensagem aparece a partir do passo indicado. */
const CONVERSA = [
  { passo: 0, de: "voce", texto: "Olá! Gostaria de agendar um transporte.\nOrigem: [seu endereço]\nDestino: [hospital ou clínica]\nData e horário: [quando]" },
  { passo: 1, de: "equipe", texto: "Olá! Vai com acompanhante? Há escadas na saída ou na chegada?" },
  { passo: 1, de: "voce", texto: "Uma acompanhante. Tem escada na saída do prédio." },
  { passo: 1, de: "equipe", texto: "Temos disponibilidade nesse horário. Seguem as condições e o orçamento." },
  { passo: 2, de: "voce", texto: "Combinado, pode confirmar." },
  { passo: 2, de: "equipe", texto: "Transporte programado. Até lá!" },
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
    <section id="como-funciona" aria-labelledby="como-t" className={ESCURO}>
      <div className={WRAP}>
        <Abertura n="03" rotulo="Como funciona" id="como-t" linhas={["Sua próxima viagem", "começa aqui."]} texto="Agendar seu transporte é simples. Você conta o que precisa, e nossa equipe ajuda a organizar cada detalhe." />
        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ol className="relative">
              <span aria-hidden="true" className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-[var(--papel)]/20" />
              <motion.span aria-hidden="true" className="absolute left-[1.35rem] top-6 w-[3px] -translate-x-px bg-[var(--sol)]" animate={{ height: `calc(${(ativo / (PASSOS.length - 1)) * 100}% - ${ativo === PASSOS.length - 1 ? 3 : 0}rem)` }} transition={{ duration: 0.6, ease: EASE }} />
              {PASSOS.map((p, i) => (
                <li key={p.n} ref={(el) => { itens.current[i] = el; }} data-i={i} className="relative pb-12 pl-20 last:pb-0 lg:pb-16">
                  <button
                    type="button"
                    onClick={() => setAtivo(i)}
                    aria-pressed={ativo === i}
                    aria-label={`Etapa ${p.n}: ${p.nome}`}
                    className={`tx-passo tx-foco absolute left-0 top-0 grid size-11 place-items-center text-[15px] font-bold transition-colors duration-300 ${i <= ativo ? "bg-[var(--sol)] text-[var(--preto)]" : "border border-[var(--papel)]/40 bg-[var(--preto)] text-[var(--papel)]"}`}
                  >
                    {p.n}
                  </button>
                  <h3 className={`tx-display text-[clamp(1.6rem,3.2vw,2.8rem)] transition-opacity duration-500 ${i === ativo ? "" : "lg:opacity-35"}`}>{p.nome}</h3>
                  <p className="mt-3 max-w-[44ch] text-[18px] leading-relaxed text-[var(--papel)]/80">{p.texto}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-col gap-4 pl-0 sm:flex-row sm:items-center lg:pl-20">
              <Acao href={linkWhatsapp()} externo>
                Agendar pelo WhatsApp
              </Acao>
              <p className="max-w-[34ch] text-[14px] leading-snug text-[var(--cinza)]">A mensagem não confirma a corrida automaticamente: a equipe responde com disponibilidade e orçamento.</p>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="mx-auto max-w-[360px] border-[10px] border-[var(--grafite)] bg-[#e9e5da] p-4 pb-6 text-[var(--preto)]" aria-label="Exemplo ilustrativo de conversa de agendamento" role="img">
                <p className="tx-rotulo mb-4 text-center text-[var(--tinta-suave)]">Exemplo de conversa</p>
                <div className="flex min-h-[22rem] flex-col justify-end gap-2.5">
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 04 · Quem confia ─────────────────────────────

function Depoimentos() {
  const [ativo, setAtivo] = useState(0);
  const [dir, setDir] = useState(1);
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const toque = useRef<number | null>(null);
  const total = DEPOIMENTOS.length;
  const ir = (n: number, foco = false) => {
    const alvo = (n + total) % total;
    setDir(n >= ativo ? 1 : -1);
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
        <Abertura n="04" rotulo="Quem confia" id="dep-t" linhas={["Quem viaja com a gente", "tem o que contar."]} texto="Histórias reais de quem conhece nosso cuidado em cada trajeto." />
        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div
            className="relative min-h-[22rem] lg:col-span-8 lg:min-h-[26rem]"
            onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (toque.current === null) return;
              const dx = e.changedTouches[0].clientX - toque.current;
              toque.current = null;
              if (Math.abs(dx) > 50) ir(ativo + (dx < 0 ? 1 : -1));
            }}
          >
            <span aria-hidden="true" className="tx-display pointer-events-none absolute -left-2 -top-10 text-[clamp(9rem,18vw,16rem)] !leading-none text-[var(--sol)]/90">
              “
            </span>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={ativo}
                id="dep-painel"
                role="tabpanel"
                aria-labelledby={`dep-aba-${ativo}`}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -30 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="relative m-0 pt-16 lg:pt-24"
              >
                <p className="tx-rotulo text-[var(--sol)]">{d.tema}</p>
                <blockquote className="m-0 mt-5">
                  <p className="text-[clamp(1.7rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-[-0.025em]">{d.texto}</p>
                </blockquote>
                <figcaption className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--papel)]/15 pt-5">
                  <span className="text-[18px] font-semibold">{d.autor}</span>
                  <span className="tx-rotulo text-[var(--cinza)]">Avaliação no Google</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="lg:col-span-4">
            <div role="tablist" aria-label="Quem avaliou" aria-orientation="vertical" onKeyDown={teclas} className="tx-trilho -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-[var(--papel)]/15 lg:px-0">
              {DEPOIMENTOS.map((x, i) => (
                <button
                  key={x.autor}
                  ref={(el) => { abas.current[i] = el; }}
                  role="tab"
                  id={`dep-aba-${i}`}
                  aria-selected={ativo === i}
                  aria-controls="dep-painel"
                  tabIndex={ativo === i ? 0 : -1}
                  onClick={() => ir(i)}
                  className={`tx-foco relative flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap border px-4 text-left text-[15px] font-semibold transition-colors lg:min-h-14 lg:border-0 lg:border-b lg:border-[var(--papel)]/15 lg:px-0 ${ativo === i ? "border-[var(--sol)] text-[var(--papel)]" : "border-[var(--papel)]/20 text-[var(--cinza)] hover:text-[var(--papel)]"}`}
                >
                  {ativo === i && <motion.span layoutId="dep-marca" aria-hidden="true" className="absolute left-0 top-1/2 hidden h-6 w-[3px] -translate-y-1/2 bg-[var(--sol)] lg:block" />}
                  <span className="tx-rotulo text-[var(--sol)] lg:pl-4">{String(i + 1).padStart(2, "0")}</span>
                  {x.autor}
                </button>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-2">
              <button type="button" onClick={() => ir(ativo - 1)} aria-label="Depoimento anterior" className="tx-foco grid size-12 place-items-center border border-[var(--papel)]/40 text-[20px] transition-colors hover:bg-[var(--papel)] hover:text-[var(--preto)]">
                ←
              </button>
              <button type="button" onClick={() => ir(ativo + 1)} aria-label="Próximo depoimento" className="tx-foco grid size-12 place-items-center bg-[var(--sol)] text-[20px] text-[var(--preto)]">
                →
              </button>
              <span className="tx-rotulo ml-3 text-[var(--cinza)]" aria-live="polite">
                {String(ativo + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>
            <a href={EMPRESA.depoimentosFonte} target="_blank" rel="noopener noreferrer" className="tx-link tx-foco mt-6 inline-block text-[14px] text-[var(--papel)]/80">
              Ver todas as avaliações no site da empresa ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 06 · A empresa ─────────────────────────────

const VALORES = ["Hombridade", "Compromisso", "Qualidade", "Pontualidade", "Empatia", "Segurança"];

function Empresa() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section aria-labelledby="empresa-t" className={CLARO}>
      <div className={WRAP}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Abertura n="06" rotulo={`Desde ${EMPRESA.desde}`} id="empresa-t" claro tamanho="text-[clamp(2.5rem,5.8vw,5.8rem)]" linhas={[`Desde ${EMPRESA.desde},`, "movendo histórias."]} />
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <Image src="/images/site-taxi/logo.png" alt={EMPRESA.nome} width={1577} height={283} className="h-auto w-full max-w-[300px]" />
          </Reveal>
        </div>
        <div ref={ref} className="relative mt-14 aspect-[16/10] overflow-hidden bg-[#e7e3d8] lg:mt-20 lg:aspect-[21/9]">
          <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
            <Image src={FOTOS.patio.src} alt={FOTOS.patio.alt} fill sizes="(min-width: 1320px) 1320px, 100vw" className="object-cover" />
          </motion.div>
        </div>
        <p className="tx-rotulo mt-3 text-[var(--tinta-suave)]">Frota atual, Porto Alegre</p>
        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-6">
            <p className="max-w-[44ch] text-[20px] leading-relaxed lg:text-[23px]">A Exclusivo Táxi Cadeirante nasceu para tornar o transporte mais acessível em Porto Alegre.</p>
            <p className="mt-5 max-w-[46ch] text-[18px] leading-relaxed text-[var(--tinta-suave)]">Uma trajetória construída com experiência, compromisso e atenção às necessidades de cada passageiro.</p>
            <p className="tx-display mt-8 text-[clamp(1.5rem,2.6vw,2.2rem)]">Porque, para nós, cada viagem importa.</p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
            <p className="tx-rotulo text-[var(--tinta-suave)]">Nossos valores</p>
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

// ───────────────────────────── 07 · Onde atendemos ─────────────────────────────

function Area() {
  const aneis = [
    { rotulo: "Porto Alegre", pos: "left-1/2 top-[35%] -translate-x-1/2" },
    { rotulo: "Região Metropolitana", pos: "left-1/2 top-[22%] -translate-x-1/2" },
    { rotulo: "Serra Gaúcha", pos: "right-[4%] top-[18%]" },
    { rotulo: "Litoral Norte", pos: "right-[2%] bottom-[22%]" },
    { rotulo: "Outros municípios do RS", pos: "left-[0%] bottom-[6%]" },
  ];
  return (
    <section aria-labelledby="area-t" className={`${ESCURO} overflow-hidden`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-6">
          <Abertura n="07" rotulo="Onde atendemos" id="area-t" tamanho="text-[clamp(2.4rem,5.4vw,5.2rem)]" linhas={["De Porto Alegre", "para onde você", "precisa ir."]} />
          <dl className="mt-12 grid gap-8">
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Base e atendimento principal</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{AREA.principal.join(" e ")}</dd>
            </Reveal>
            <Reveal>
              <dt className="tx-rotulo text-[var(--sol)]">Viagens programadas</dt>
              <dd className="mt-3 text-[19px] leading-relaxed">{AREA.programadas.join(" · ")}</dd>
            </Reveal>
          </dl>
          <Reveal className="mt-8">
            <p className="max-w-[48ch] text-[15px] leading-relaxed text-[var(--papel)]/75">Viagens mais longas dependem de programação prévia e de disponibilidade.</p>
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

// ───────────────────────────── 08 · Perguntas ─────────────────────────────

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
          <Abertura n="08" rotulo="Perguntas frequentes" id="faq-t" claro tamanho="text-[clamp(2.3rem,3.8vw,3.8rem)]" linhas={["Antes de partir,", "tire suas dúvidas."]} />
        </div>
        <div className="lg:col-span-8 lg:pt-4">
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

// ───────────────────────────── 09 · Vamos? ─────────────────────────────

function Agendar() {
  return (
    <section id="agendar" aria-labelledby="agendar-t" className={`${ESCURO} relative overflow-hidden`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-5">
          <Abertura n="09" rotulo="Vamos?" id="agendar-t" tamanho="text-[clamp(2.5rem,5.6vw,5.6rem)]" linhas={["Seu próximo", "destino", "começa aqui."]} />
          <Reveal className="mt-8">
            <p className="max-w-[36ch] text-[19px] leading-relaxed text-[var(--papel)]/85">Conte para onde você precisa ir. Nossa equipe ajuda a organizar sua viagem.</p>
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
            <dd className="mt-1.5">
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
          <Veiculo />
          <Destinos />
          <ComoFunciona />
          <Depoimentos />
          <Galeria />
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
