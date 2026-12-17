"use client";

import { useRef, type ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel } from "@/components/proposal-restaurantes/primitives";
import { CLARO, ESCURO, H2, PX, ROTULO, WRAP, dois } from "@/components/proposal-leiteria/estilo";
import { CAMPANHA, LANCAMENTO, reais } from "./config";
import { BotaoWhatsapp, Oferta } from "./oferta";
import { Sol } from "./sol";
import { Tela, type Filme } from "./tela";
import "./verao.css";

/**
 * Campanha de lançamento do Grupo Leiteria em Atlântida: oferta → ideia → filmes → datas.
 * Identidade da proposta `/proposta/leiteria` (tipografia, preto/papel, rótulos mono, REC), com uma
 * imagem-chave própria: o sol da temporada, que conduz o hero, o valor, a curva, o cronograma e o final.
 * Nenhuma marca do grupo é citada enquanto a operação não for confirmada (ver `config.ts`).
 */

const Assinatura = () => (
  <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.24em] text-white/90 sm:tracking-[0.3em]">
    <ProcreatingMark className="size-4 shrink-0" />
    Procreating Co. × Grupo Leiteria
  </p>
);

function Hero() {
  return (
    <header data-palco className="lv-palco">
      <div className="lv-pin">
        <Sol modo="nascer" />
        <div className="lv-hero">
          <div className="lv-topo">
            <Assinatura />
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 sm:text-[11px]">
              <i className="lv-rec" data-ativo="true" aria-hidden="true" />
              {CAMPANHA.local} / {CAMPANHA.temporada}
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
            <h1 className="lv-h1 font-display font-light">
              {["O verão", "começa antes", "da estreia."].map((l, i) => (
                <span key={l} className="lv-l">
                  <span style={{ ["--i" as string]: i }}>{l} </span>
                </span>
              ))}
            </h1>
            <div className="lv-sub lg:pb-4">
              <p className="max-w-[30ch] text-[16px] leading-snug text-white/85 lg:text-[18px]">Três vídeos, fotos e captação em Atlântida, com transporte da equipe incluído.</p>
              <p className="mt-2 flex items-baseline gap-3 whitespace-nowrap font-display font-light leading-none tracking-tight">
                <span className="sr-only">De </span>
                <s className="text-[20px] text-white/65 decoration-1">{reais(CAMPANHA.investimento.original)}</s>
                <span className="sr-only"> por </span>
                <span className="text-[38px] text-[var(--sol)] lg:text-[52px]">{reais(CAMPANHA.investimento.especial)}</span>
              </p>
              <a href="#oferta" className="mt-4 inline-flex min-h-11 items-center gap-2 border-b border-white/50 text-[15px] font-medium transition-colors hover:border-white">
                Ver o que está incluído
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// ───────────────────────────── 04 · Datas ─────────────────────────────

function Etapa({ n, quando, nome, children }: { n: number; quando: string; nome: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-8 lg:py-10">
      <Reveal className="md:col-span-7">
        <p className={`${ROTULO} text-black/60`}>
          {dois(n)} — {quando}
        </p>
        <h3 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.9rem)] font-light leading-none tracking-tight">{nome}</h3>
      </Reveal>
      <Reveal delay={0.06} className="md:col-span-5 md:pt-8">
        <p className="max-w-[44ch] text-[16px] leading-relaxed text-black/75">{children}</p>
      </Reveal>
    </li>
  );
}

function Datas() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 65%"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const top = useTransform(p, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);
  return (
    <section aria-labelledby="datas-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04" tone="light">
            Datas
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="datas-t" className={`${H2} mt-8 max-w-[15ch]`}>
            Uma boa estreia começa antes de abrir as portas.
          </h2>
        </Reveal>

        <div ref={ref} className="relative mt-14 pl-9 sm:pl-14 lg:mt-20 lg:pl-20">
          <div className="absolute bottom-0 left-[10px] top-0 w-px bg-black/20" aria-hidden="true">
            <motion.span className="absolute inset-0 origin-top bg-black" style={{ scaleY: p }} />
            <motion.span className="absolute left-1/2 z-10 size-[21px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black bg-[var(--sol)]" style={{ top }} />
          </div>
          <ol>
            <Etapa n={1} quando="Antes da captação" nome="Alinhamento criativo">
              Definimos juntos a operação participante, as novidades e a data oficial.
            </Etapa>
            <li className="-ml-2 bg-[#0a0a0a] px-6 py-10 text-white sm:px-10 lg:py-14">
              <Reveal>
                <p className={`${ROTULO} flex items-center gap-2 text-white/75`}>
                  <i className="lv-rec" data-ativo="true" aria-hidden="true" />
                  02 — Dia de captação
                </p>
                <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
                  <h3 className="md:col-span-7">
                    <span className="block font-display text-[clamp(5.4rem,17vw,14rem)] font-light leading-[0.78] tracking-[-0.05em]" aria-hidden="true">
                      22.12
                    </span>
                    <span className="mt-6 block font-display text-[clamp(1.4rem,2.4vw,2rem)] font-light leading-tight tracking-tight">Terça-feira, 22 de dezembro</span>
                  </h3>
                  <p className="max-w-[40ch] text-[16px] leading-relaxed text-white/80 md:col-span-5">
                    Quatro horas de foto e vídeo em Atlântida, com o transporte da equipe incluído.
                  </p>
                </div>
              </Reveal>
            </li>
            <Etapa n={3} quando="Depois da captação" nome="Pós-produção">
              Edição, cor e som dos três vídeos.
            </Etapa>
            <Etapa n={4} quando={LANCAMENTO.abertura ?? "Data de abertura a confirmar"} nome="Campanha de lançamento">
              Os três vídeos entram em sequência até a abertura.
            </Etapa>
          </ol>
        </div>

      </div>
    </section>
  );
}

// ───────────────────────────── 02 · A ideia ─────────────────────────────

const altura = (x: number) => 300 - 260 * Math.pow(x, 2.1);
const CURVA = Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${(i / 40) * 1000} ${altura(i / 40).toFixed(1)}`).join("");
const MOMENTOS = [
  { x: 0.12, nome: "Curiosidade", texto: "Algo está vindo." },
  { x: 0.52, nome: "Desejo", texto: "Os bastidores abrem o apetite." },
  { x: 0.9, nome: "Estreia", texto: "A novidade se revela." },
];

function Ideia() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 25%"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const cx = useTransform(p, (v) => Math.min(1, Math.max(0, v)) * 900);
  const cy = useTransform(p, (v) => altura(Math.min(1, Math.max(0, v)) * 0.9));
  return (
    <section aria-labelledby="ideia-t" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02">A ideia</SectionLabel>
        </Reveal>
        <h2 id="ideia-t" className="mt-10 font-display text-[clamp(2.3rem,6.6vw,6.2rem)] font-light leading-[0.98] tracking-[-0.03em]">
          <span className="block text-white/60">Não queremos apenas anunciar uma chegada.</span>
          <span className="lv-preenche mt-[0.35em] block">Queremos fazer as pessoas esperarem por ela.</span>
        </h2>

        <div ref={ref} className="mt-16 lg:mt-24">
          <svg viewBox="0 0 1000 320" className="w-full overflow-visible" role="img" aria-label="A expectativa cresce a cada filme até a estreia">
            <path d={CURVA} fill="none" stroke="white" strokeOpacity="0.45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {MOMENTOS.map((m) => (
              <line key={m.nome} x1={m.x * 1000} x2={m.x * 1000} y1={altura(m.x)} y2="320" stroke="white" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="3 5" />
            ))}
            <motion.circle r="24" fill="#fbc02d" style={{ cx, cy }} />
          </svg>
          <ol className="grid grid-cols-1 gap-8 border-t border-white/20 pt-8 md:grid-cols-3 md:gap-10">
            {MOMENTOS.map((m, i) => (
              <li key={m.nome}>
                <Reveal delay={i * 0.08}>
                  <h3 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-light leading-none tracking-tight">{m.nome}</h3>
                  <p className="mt-3 max-w-[34ch] text-[16px] leading-relaxed text-white/70">{m.texto}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 03 · Os três filmes ─────────────────────────────

type DadosFilme = { id: Filme; tipo: string; nome: string; objetivo: string };
const FILMES: DadosFilme[] = [
  { id: "spoiler", tipo: "Spoiler", nome: "Tem alguma coisa chegando.", objetivo: "Um teaser com detalhes e um reveal parcial. Gera curiosidade sem entregar tudo." },
  { id: "preparacao", tipo: "Preparação", nome: "Antes do primeiro pedido.", objetivo: "Equipe, cozinha e ambiente tomando forma. Aproxima o público e aumenta a espera." },
  { id: "lancamento", tipo: "Lançamento", nome: "Atlântida, estamos chegando.", objetivo: "O comercial da estreia, com marca, local e data. Serve para o perfil e para anúncios." },
];

/** Mesma gramática, três climas: preto, papel e o amarelo do sol. */
const CLIMA: Record<Filme, { secao: string; sub: string; tela: string; texto: string; claro: boolean }> = {
  spoiler: { secao: "bg-[#0a0a0a] text-white", sub: "text-white/65", tela: "lg:col-span-5 lg:col-start-8 lg:row-start-1", texto: "lg:col-span-6 lg:row-start-1", claro: false },
  preparacao: { secao: "bg-[#f4f3f1] text-[#0a0a0a]", sub: "text-black/65", tela: "lg:col-span-5 lg:row-start-1", texto: "lg:col-span-6 lg:col-start-7 lg:row-start-1", claro: true },
  lancamento: { secao: "bg-[var(--sol)] text-[#0a0a0a]", sub: "text-black/75", tela: "lg:col-span-5 lg:col-start-8 lg:row-start-1", texto: "lg:col-span-6 lg:row-start-1", claro: true },
};

function BlocoFilme({ f, i }: { f: DadosFilme; i: number }) {
  const c = CLIMA[f.id];
  return (
    <article aria-labelledby={`filme-${f.id}`} className={`${c.secao} ${PX} py-20 lg:py-24`}>
      <div className={`${WRAP} grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-10`}>
        <div className={c.texto}>
          <Reveal>
            <p className={`${ROTULO} ${c.sub}`}>
              Filme {dois(i + 1)} — {f.tipo}
            </p>
            <h3 id={`filme-${f.id}`} className="mt-6 max-w-[11ch] font-display text-[clamp(2.9rem,7.2vw,6.6rem)] font-light leading-[0.92] tracking-[-0.035em]">
              {f.nome}
            </h3>
            <p className="mt-8 max-w-[44ch] text-[17px] leading-relaxed">{f.objetivo}</p>
          </Reveal>
        </div>
        <Reveal className={c.tela}>
          <Tela filme={f.id} n={i + 1} tom={c.claro ? "claro" : "escuro"} />
        </Reveal>
      </div>
    </article>
  );
}

function Filmes() {
  return (
    <section aria-labelledby="filmes-t">
      <div className={`${ESCURO} !pb-0 lg:!pb-0`}>
        <div className={`${WRAP} border-t border-white/20 pt-20 lg:pt-32`}>
          <Reveal>
            <SectionLabel n="03">Os três filmes</SectionLabel>
          </Reveal>
          <h2 id="filmes-t" className="mt-10 font-display text-[clamp(2.9rem,9.4vw,9rem)] font-light leading-[0.94] tracking-[-0.04em]">
            {["Três filmes.", "Uma campanha.", "Um novo verão."].map((l, i) => (
              <Reveal key={l} delay={i * 0.1} className={i === 1 ? "sm:pl-[1.1em]" : i === 2 ? "sm:pl-[2.2em]" : ""}>
                <span className="block">{l} </span>
              </Reveal>
            ))}
          </h2>
        </div>
      </div>
      {FILMES.map((f, i) => (
        <BlocoFilme key={f.id} f={f} i={i} />
      ))}
    </section>
  );
}

// ───────────────────────────── Encerramento: o sol se põe ─────────────────────────────

function Encerramento() {
  return (
    <section aria-labelledby="fim-t" data-palco className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-[#0a0a0a] text-white">
      <Sol modo="por" />
      <div className={`relative bg-gradient-to-t from-[#0a0a0a] from-55% to-transparent ${PX} pb-10 pt-40`}>
        <div className={WRAP}>
          <h2 id="fim-t" className="font-display text-[clamp(2.5rem,7.4vw,7rem)] font-light leading-[0.95] tracking-[-0.035em]">
            <Reveal>
              <span className="block">Vamos fazer essa </span>
              <span className="block">estreia acontecer?</span>
            </Reveal>
          </h2>
          <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-center">
            <p className="font-display font-light leading-none tracking-tight">
              <span className="sr-only">De </span>
              <s className="mr-4 text-[22px] text-white/65 decoration-1">{reais(CAMPANHA.investimento.original)}</s>
              <span className="sr-only"> por </span>
              <span className="whitespace-nowrap text-[clamp(3rem,6vw,5rem)] text-[var(--sol)]">{reais(CAMPANHA.investimento.especial)}</span>
              <span className="mt-3 block font-sans text-[15px] font-normal tracking-normal text-white/80">PIX ou cartão de crédito</span>
            </p>
            <BotaoWhatsapp className="bg-white text-black hover:bg-[var(--sol)]">Conversar pelo WhatsApp</BotaoWhatsapp>
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t border-white/20 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Assinatura />
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 sm:text-[11px]">
              {CAMPANHA.local} / {CAMPANHA.temporada}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PropostaVerao() {
  const { scrollYProgress } = useScroll();
  const progresso = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <MotionConfig reducedMotion="user">
      <main className="lv relative overflow-x-clip bg-[#0a0a0a] font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progresso }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70 mix-blend-difference" />
        <Hero />
        <Oferta />
        <Ideia />
        <Filmes />
        <Datas />
        <Encerramento />
      </main>
    </MotionConfig>
  );
}
