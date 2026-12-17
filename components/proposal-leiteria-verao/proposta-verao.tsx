"use client";

import { useRef, type ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel, WhatsappIcon, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { CLARO, EASE, ESCURO, H2, PX, ROTULO, WRAP, dois } from "@/components/proposal-leiteria/estilo";
import { brl } from "@/components/proposal-leiteria/pagamento";
import { CAMPANHA, ECONOMIA, LANCAMENTO } from "./config";
import { Sol } from "./sol";
import { Tela, type Filme } from "./tela";
import "./verao.css";

/**
 * Campanha de lançamento do Grupo Leiteria em Atlântida: quando → ideia → filmes → escopo → valor.
 * Identidade da proposta `/proposta/leiteria` (tipografia, preto/papel, rótulos mono, REC), com uma
 * imagem-chave própria: o sol da temporada, que conduz o hero, o cronograma, a curva e o final.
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
            <p className="lv-sub max-w-[34ch] text-[16px] leading-snug text-white/85 lg:max-w-[27ch] lg:pb-4 lg:text-[19px]">
              Uma campanha audiovisual para transformar a chegada da nova temporada em expectativa, desejo e movimento.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

// ───────────────────────────── 01 · Datas e planejamento ─────────────────────────────

function Etapa({ n, quando, nome, children }: { n: number; quando: string; nome: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:gap-8 lg:py-14">
      <Reveal className="md:col-span-7">
        <p className={`${ROTULO} text-black/60`}>
          {dois(n)} — {quando}
        </p>
        <h3 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.8rem)] font-light leading-none tracking-tight">{nome}</h3>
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
          <SectionLabel n="01" tone="light">
            Datas e planejamento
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
              Definimos juntos a operação participante, as novidades, a data oficial de lançamento e as mensagens principais da campanha.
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
                    Captação presencial em Atlântida: um período de produção planejado para registrar os bastidores, a preparação, os produtos e os elementos da campanha.
                  </p>
                </div>
              </Reveal>
            </li>
            <Etapa n={3} quando="Depois da captação" nome="Pós-produção">
              Seleção das imagens, montagem, edição criativa, tratamento de cor, desenho de som e finalização dos três vídeos.
            </Etapa>
            <Etapa n={4} quando={LANCAMENTO.abertura ?? "Data de abertura a confirmar"} nome="Campanha de lançamento">
              Com o material aprovado, os conteúdos entram em sequência, coordenados com a data oficial de abertura.
            </Etapa>
          </ol>
        </div>

        <Reveal className="mt-12 lg:mt-20">
          <p className="flex flex-col gap-2 border-t border-black/20 pt-8 font-display text-[clamp(1.9rem,4.1vw,3.5rem)] font-light leading-none tracking-tight md:flex-row md:items-center md:justify-between md:gap-6">
            {["Expectativa", "Preparação", "Lançamento"].map((x, i) => (
              <span key={x} className={`flex items-center gap-5 ${i > 0 ? "md:flex-1 md:justify-end" : ""}`}>
                {i > 0 && (
                  <span className="text-black/45 max-md:order-first" aria-hidden="true">
                    →
                  </span>
                )}
                {x}
              </span>
            ))}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ───────────────────────────── 02 · A ideia ─────────────────────────────

const altura = (x: number) => 300 - 260 * Math.pow(x, 2.1);
const CURVA = Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${(i / 40) * 1000} ${altura(i / 40).toFixed(1)}`).join("");
const MOMENTOS = [
  { x: 0.12, nome: "Curiosidade", texto: "O primeiro filme avisa que algo está vindo. Não diz o quê." },
  { x: 0.52, nome: "Desejo", texto: "O segundo abre os bastidores e transforma a preparação em vontade de estar lá." },
  { x: 0.9, nome: "Estreia", texto: "O terceiro revela a novidade e convida o público a viver a experiência." },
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
        <Reveal className="mt-10 lg:mt-16 lg:grid lg:grid-cols-12">
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-white/75 lg:col-span-6 lg:col-start-7">
            Uma única narrativa, contada em três momentos. Cada filme responde a uma pergunta e deixa a próxima no ar, até o dia da estreia.
          </p>
        </Reveal>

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

type DadosFilme = { id: Filme; tipo: string; nome: string; objetivo: string; gancho: string; execucao: string[]; estetica: string; nota?: string };
const FILMES: DadosFilme[] = [
  {
    id: "spoiler",
    tipo: "Spoiler",
    nome: "Tem alguma coisa chegando.",
    objetivo: "Um teaser que gera curiosidade sem revelar tudo. Quem assiste precisa querer descobrir o que está acontecendo.",
    gancho: "Atlântida. Tem alguma coisa chegando.",
    execucao: [
      "Planos fechados de embalagens, ingredientes e detalhes da operação.",
      "Som ambiente tratado como cinema, com cortes rápidos e silêncio.",
      "Poucas palavras na tela e um reveal parcial do lugar.",
    ],
    estetica: "Misteriosa, dinâmica, provocativa.",
  },
  {
    id: "preparacao",
    tipo: "Preparação",
    nome: "Antes do primeiro pedido.",
    objetivo: "Os bastidores da novidade tomando forma. Aproxima as pessoas de quem faz e aumenta a espera.",
    gancho: "O verão está chegando. E por aqui, ele já começou.",
    execucao: [
      "Equipe em movimento, ambiente sendo montado, cozinha e produtos em preparo.",
      "Montagem rítmica: um processo puxa o outro pelo som e pelo gesto.",
      "A intensidade cresce até o último corte.",
    ],
    estetica: "Documental, humana, energética, com acabamento publicitário.",
  },
  {
    id: "lancamento",
    tipo: "Lançamento",
    nome: "Atlântida, estamos chegando.",
    objetivo: "O filme comercial da campanha. Anuncia a estreia e chama para a visita.",
    gancho: "O sabor do verão tem encontro marcado em Atlântida.",
    execucao: [
      "Abertura de alto impacto: produto, espaço e experiência revelados.",
      "Movimento, textura, luz e gastronomia em ritmo crescente.",
      "Final com marca, localização e data oficial, após alinhamento com vocês.",
    ],
    estetica: "Publicitária, marcante, vibrante.",
    nota: "Funciona no perfil e também como criativo para anúncios.",
  },
];

/** Mesma gramática, três climas: preto, papel e o amarelo do sol. */
const CLIMA: Record<Filme, { secao: string; sub: string; linha: string; tela: string; texto: string; claro: boolean }> = {
  spoiler: { secao: "bg-[#0a0a0a] text-white", sub: "text-white/65", linha: "border-white/20", tela: "lg:col-span-5 lg:col-start-8 lg:row-start-1", texto: "lg:col-span-6 lg:row-start-1", claro: false },
  preparacao: { secao: "bg-[#f4f3f1] text-[#0a0a0a]", sub: "text-black/65", linha: "border-black/20", tela: "lg:col-span-5 lg:row-start-1", texto: "lg:col-span-6 lg:col-start-7 lg:row-start-1", claro: true },
  lancamento: { secao: "bg-[var(--sol)] text-[#0a0a0a]", sub: "text-black/75", linha: "border-black/30", tela: "lg:col-span-5 lg:col-start-8 lg:row-start-1", texto: "lg:col-span-6 lg:row-start-1", claro: true },
};

function BlocoFilme({ f, i }: { f: DadosFilme; i: number }) {
  const c = CLIMA[f.id];
  return (
    <article aria-labelledby={`filme-${f.id}`} className={`${c.secao} ${PX} py-20 lg:py-32`}>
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
        <div className={`grid grid-cols-1 gap-8 border-t pt-8 md:grid-cols-12 md:gap-10 lg:col-span-12 ${c.linha}`}>
          <Reveal className="md:col-span-5">
            <p className={`${ROTULO} ${c.sub}`}>Gancho</p>
            <p className="mt-4 max-w-[22ch] font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-light leading-[1.12] tracking-tight">“{f.gancho}”</p>
          </Reveal>
          <Reveal delay={0.06} className="md:col-span-7">
            <p className={`${ROTULO} ${c.sub}`}>Como vamos filmar</p>
            <ul className="mt-4 space-y-2.5 text-[16px] leading-relaxed">
              {f.execucao.map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-[0.8em] h-px w-3 shrink-0 bg-current opacity-60" aria-hidden="true" />
                  {x}
                </li>
              ))}
            </ul>
            <p className={`mt-6 text-[15px] leading-relaxed ${c.sub}`}>
              {f.estetica}
              {f.nota && ` ${f.nota}`}
            </p>
          </Reveal>
        </div>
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

// ───────────────────────────── 04 · Entrega ─────────────────────────────

const CREDITOS = [
  ["Planejamento", "Campanha de lançamento"],
  ["Conceito e roteiro", "Três filmes, uma narrativa"],
  ["Direção criativa", "Da captação ao corte final"],
  ["Captação", "Uma produção presencial em Atlântida, com até quatro horas"],
  ["Equipe", "Dois profissionais na produção"],
  ["Finalização", "Edição, cor e desenho de som"],
  ["Formato", "Três vídeos verticais para redes sociais"],
  ["Estratégia", "Orientação sobre a sequência de publicação"],
] as const;

function Entrega() {
  return (
    <section aria-labelledby="entrega-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04" tone="light">
            O que vamos entregar
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="entrega-t" className={`${H2} mt-8 max-w-[12ch]`}>
            Da primeira ideia ao último frame.
          </h2>
        </Reveal>
        {/* como os créditos de um filme: função à esquerda, entrega à direita */}
        <dl className="mt-16 space-y-7 md:space-y-5 lg:mt-24">
          {CREDITOS.map(([funcao, entrega]) => (
            <Reveal key={funcao} className="grid grid-cols-1 gap-x-8 gap-y-1.5 md:grid-cols-12 md:items-baseline">
              <dt className={`${ROTULO} text-black/60 md:col-span-4 md:text-right`}>{funcao}</dt>
              <dd className="max-w-[26ch] font-display text-[clamp(1.5rem,3vw,2.6rem)] font-light leading-[1.08] tracking-tight md:col-span-8">{entrega}</dd>
            </Reveal>
          ))}
        </dl>
        <Reveal className="mt-16 md:grid md:grid-cols-12 md:gap-x-8 lg:mt-20">
          <p className="max-w-[58ch] text-[15px] leading-relaxed text-black/65 md:col-span-8 md:col-start-5">
            Escopo pontual e fechado. Gestão de tráfego pago, publicação nos perfis, fotografia avulsa, captações adicionais e cobertura de Stories não estão incluídas.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ───────────────────────────── 05 · Investimento ─────────────────────────────

function Investimento() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.4 });
  const { original, especial } = CAMPANHA.investimento;
  return (
    <section aria-labelledby="investimento-t" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="05">Investimento</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="investimento-t" className={`${H2} mt-8 max-w-[14ch]`}>
            Uma estreia merece uma campanha à altura.
          </h2>
        </Reveal>

        <div ref={ref} className="mt-20 border-t border-white/20 pt-10 lg:mt-28 lg:pt-14">
          <p className={`${ROTULO} flex items-center gap-3 leading-relaxed text-white/85`}>
            <span className="size-2.5 shrink-0 rounded-full bg-[var(--sol)]" aria-hidden="true" />
            Condição especial para o Grupo Leiteria
          </p>
          <p className="mt-8 font-display text-[clamp(1.6rem,3.2vw,2.8rem)] font-light leading-none tracking-tight text-white/65">
            <span className="sr-only">Valor original: </span>
            <s className="relative inline-block tabular-nums no-underline">
              {brl(original)}
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-0 top-[54%] h-px origin-left bg-white"
                initial={false}
                animate={{ scaleX: visto ? 1 : 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
              />
            </s>
          </p>
          <p className="mt-4 whitespace-nowrap font-display text-[clamp(3.2rem,14.6vw,12.4rem)] font-light leading-[0.9] tracking-[-0.05em]">
            <span className="sr-only">Valor final: </span>
            {brl(especial)}
          </p>
          <p className="mt-7 font-display text-[clamp(1.3rem,2.2vw,1.9rem)] font-light leading-tight tracking-tight text-[var(--sol)]">Economia de {brl(ECONOMIA)}.</p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed">Pagamento via PIX ou cartão de crédito.</p>
            <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-white/65">Parcelamento disponível no cartão, sujeito às condições e taxas do meio de pagamento.</p>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-6 lg:col-start-7">
            <p className="max-w-[18ch] font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-light leading-[1.06] tracking-tight">Vamos fazer esse lançamento acontecer?</p>
            <a
              href={whatsappHref(CAMPANHA.contato.whatsapp, CAMPANHA.contato.mensagem)}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 flex min-h-16 w-full items-center justify-between gap-4 bg-white px-6 text-base font-medium text-black transition-colors hover:bg-[var(--sol)]"
            >
              <span className="flex items-center gap-3">
                <WhatsappIcon className="size-5 shrink-0" />
                Conversar pelo WhatsApp
              </span>
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      </div>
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
              <span className="block">O verão passa. </span>
              <span className="block">Uma grande estreia fica na memória.</span>
            </Reveal>
          </h2>
          <div className="mt-16 flex flex-col gap-4 border-t border-white/20 pt-8 sm:flex-row sm:items-center sm:justify-between lg:mt-24">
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
        <Datas />
        <Ideia />
        <Filmes />
        <Entrega />
        <Investimento />
        <Encerramento />
      </main>
    </MotionConfig>
  );
}
