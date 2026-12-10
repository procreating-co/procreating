"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Play, Plus, X } from "lucide-react";
import { prefereMenosMovimento, useEmVista, WhatsappIcon } from "@/components/proposal-restaurantes/primitives";
import { brl } from "@/components/proposal-marcelogomes/pagamento";
import { PROPOSTA_NICOLE, type Referencia } from "./config";
import { dois, mensagemFormanda, servicoPorId, totalMaquiagens, type Evento } from "./formandas";

/**
 * Demonstrações conceituais da proposta Nicole Kaspary. Identidade das demos: marfim, areia,
 * café e serifa editorial — elegante e próxima, sem luxo artificial. Nenhuma demo faz ação
 * externa: não agenda, não envia, não cobra. Espaços de fotografia são marcados como tal
 * (não usamos fotos que não sejam da Nicole).
 */

export const SERIF = "[font-family:var(--font-nk-serif),Georgia,serif]";
const MARFIM = "bg-[#f6f1ea]";
const EASE = [0.22, 1, 0.36, 1] as const;

function useReduzido() {
  const [r, setR] = useState(false);
  useEffect(() => setR(prefereMenosMovimento()), []);
  return r;
}

/** Espaço reservado para fotografia real da Nicole (tonal, com legenda discreta). */
function Foto({ className = "", legenda = "Fotografia · acervo da Nicole", tom = "bg-[#e6dccf]" }: { className?: string; legenda?: string; tom?: string }) {
  return (
    <div className={`relative overflow-hidden ${tom} ${className}`}>
      <div className="absolute inset-[6%] border border-[#2a211c]/10" />
      <span className={`absolute bottom-[7%] left-[8%] text-[11px] italic text-[#2a211c]/45 ${SERIF}`}>{legenda}</span>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Site oficial · noivas — mockup desktop em escala real (1000px), rolando sozinho
// ────────────────────────────────────────────────────────────────────────────────────────────

const LARGURA_SITE = 1000;

function PaginaNoivas() {
  return (
    <div className={`${MARFIM} text-[#2a211c]`} style={{ width: LARGURA_SITE }}>
      {/* nav */}
      <div className="flex items-center justify-between px-12 py-6">
        <span className={`text-[26px] tracking-tight ${SERIF}`}>Nicole Kaspary</span>
        <div className="flex items-center gap-7 text-[12px] uppercase tracking-[0.18em] text-[#2a211c]/70">
          <span>Portfólio</span>
          <span>Planejamento de beleza</span>
          <span>Experiência</span>
          <span>Depoimentos</span>
          <span className="bg-[#2a211c] px-4 py-2.5 text-[#f6f1ea]">Agendar reunião</span>
        </div>
      </div>
      {/* hero */}
      <div className="grid grid-cols-12 gap-8 px-12 pb-16 pt-8">
        <div className="col-span-6 flex flex-col justify-end pb-6">
          <p className="text-[12px] uppercase tracking-[0.3em] text-[#8b7765]">Noivas</p>
          <p className={`mt-6 text-[64px] font-light leading-[0.98] tracking-tight ${SERIF}`}>
            Maquiagem e planejamento de beleza para <em>noivas</em>.
          </p>
          <p className="mt-7 max-w-[30ch] text-[17px] leading-relaxed text-[#2a211c]/70">
            Uma conversa antes de tudo: conhecer o teu casamento, planejar a tua beleza e cuidar de cada detalhe.
          </p>
          <span className="mt-9 inline-flex w-fit items-center gap-3 border-b border-[#2a211c] pb-1.5 text-[13px] uppercase tracking-[0.2em]">
            Agendar uma conversa <ArrowRight className="size-4" />
          </span>
        </div>
        <Foto className="col-span-6 aspect-[4/5]" legenda="Retrato editorial · acervo da Nicole" />
      </div>
      {/* portfólio */}
      <div className="px-12 pb-16">
        <div className="flex items-end justify-between border-t border-[#2a211c]/15 pt-6">
          <p className={`text-[36px] font-light tracking-tight ${SERIF}`}>Portfólio</p>
          <p className="text-[12px] uppercase tracking-[0.2em] text-[#2a211c]/55">Fotografias e vídeos</p>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-3">
          <Foto className="col-span-2 row-span-2 aspect-square" tom="bg-[#ded2c3]" legenda="Noiva · resultado" />
          <Foto className="aspect-[4/5]" legenda="Detalhe" />
          <Foto className="aspect-[4/5]" tom="bg-[#d8cbbb]" legenda="Prévia" />
          <div className="relative col-span-2 flex aspect-[2/1] items-center justify-center bg-[#2a211c]">
            <span className="flex size-14 items-center justify-center rounded-full border border-[#f6f1ea]/60 text-[#f6f1ea]">
              <Play className="size-5 translate-x-0.5" />
            </span>
            <span className={`absolute bottom-4 left-5 text-[13px] italic text-[#f6f1ea]/70 ${SERIF}`}>Vídeo de apresentação</span>
          </div>
        </div>
      </div>
      {/* planejamento */}
      <div className="bg-[#2a211c] px-12 py-16 text-[#f6f1ea]">
        <p className="text-[12px] uppercase tracking-[0.3em] text-[#f6f1ea]/55">Planejamento de beleza</p>
        <p className={`mt-4 max-w-[18ch] text-[44px] font-light leading-[1.05] tracking-tight ${SERIF}`}>Do primeiro encontro ao grande dia.</p>
        <div className="mt-10 grid grid-cols-3 gap-8">
          {["Prévia da maquiagem", "Planejamento", "O dia do casamento"].map((t, i) => (
            <div key={t} className="border-t border-[#f6f1ea]/25 pt-5">
              <p className={`text-[34px] font-light ${SERIF}`}>{dois(i + 1)}</p>
              <p className="mt-2 text-[16px]">{t}</p>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-[85%] bg-[#f6f1ea]/15" />
                <div className="h-1.5 w-[60%] bg-[#f6f1ea]/15" />
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* formatos */}
      <div className="px-12 py-16">
        <p className={`text-[36px] font-light tracking-tight ${SERIF}`}>Formatos de contratação</p>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`border border-[#2a211c]/15 p-6 ${i === 1 ? "bg-[#ece3d8]" : ""}`}>
              <p className="text-[12px] uppercase tracking-[0.2em] text-[#8b7765]">Formato {dois(i + 1)}</p>
              <div className="mt-5 space-y-2">
                {[90, 75, 82, 55].slice(0, 2 + i).map((w, k) => (
                  <div key={k} className="h-1.5 bg-[#2a211c]/12" style={{ width: `${w}%` }} />
                ))}
              </div>
              <p className={`mt-6 text-[15px] italic text-[#2a211c]/60 ${SERIF}`}>Valores apresentados na reunião</p>
            </div>
          ))}
        </div>
      </div>
      {/* depoimentos */}
      <div className="bg-[#ece3d8] px-12 py-16">
        <p className={`text-[80px] leading-none text-[#8b7765] ${SERIF}`}>“</p>
        <div className="-mt-6 max-w-[70%] space-y-3">
          <div className="h-2 w-full bg-[#2a211c]/12" />
          <div className="h-2 w-[92%] bg-[#2a211c]/12" />
          <div className="h-2 w-[70%] bg-[#2a211c]/12" />
        </div>
        <p className="mt-6 text-[12px] uppercase tracking-[0.2em] text-[#2a211c]/55">Depoimento real de uma noiva</p>
      </div>
      {/* formulário */}
      <div className="grid grid-cols-12 gap-8 px-12 py-16">
        <div className="col-span-5">
          <p className={`text-[40px] font-light leading-[1.05] tracking-tight ${SERIF}`}>Vamos conversar sobre o teu casamento?</p>
        </div>
        <div className="col-span-7 grid grid-cols-2 gap-x-6 gap-y-5">
          {["Teu nome", "Data do casamento", "Cidade e local", "Como conheceu meu trabalho"].map((c) => (
            <div key={c} className="border-b border-[#2a211c]/25 pb-2 text-[13px] text-[#2a211c]/55">
              {c}
            </div>
          ))}
          <span className="col-span-2 mt-2 w-fit bg-[#2a211c] px-6 py-3.5 text-[12px] uppercase tracking-[0.2em] text-[#f6f1ea]">
            Escolher um horário
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[#2a211c]/15 px-12 py-6 text-[12px] text-[#2a211c]/55">
        <span className={`text-[18px] text-[#2a211c] ${SERIF}`}>Nicole Kaspary</span>
        <span>Instagram · WhatsApp · Agendamento</span>
      </div>
    </div>
  );
}

/** Navegador com o site em escala; a página rola devagar enquanto está na tela. */
export function MockupSiteNoivas() {
  const caixa = useRef<HTMLDivElement>(null);
  const pagina = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.5);
  const [altura, setAltura] = useState(2000);
  const visivel = useEmVista(caixa, { limiar: 0.3 });
  const reduzido = useReduzido();
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => {
      setEscala(el.clientWidth / LARGURA_SITE);
      if (pagina.current) setAltura(pagina.current.scrollHeight);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    if (pagina.current) ro.observe(pagina.current);
    document.fonts?.ready.then(medir);
    return () => ro.disconnect();
  }, []);
  // altura visível do site: 1000 × 620 no desktop; mais alta no celular para a página respirar
  const janela = LARGURA_SITE * (escala < 0.5 ? 1.05 : 0.62);
  const curso = Math.max(0, altura - janela);
  const ativo = visivel && !reduzido;
  return (
    <div className="overflow-hidden border border-white/15 bg-[#0f0f0f] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]" aria-hidden="true">
      <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2.5">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-white/20" />
          ))}
        </span>
        <span className="flex-1 truncate bg-white/[0.06] px-3 py-1 text-center font-mono text-[10px] tracking-[0.12em] text-white/50">
          Site oficial · Nicole Kaspary
        </span>
      </div>
      <div ref={caixa} className="relative w-full overflow-hidden" style={{ height: janela * escala }}>
        <motion.div
          ref={pagina}
          className="absolute left-0 top-0 origin-top-left"
          style={{ scale: escala }}
          animate={ativo ? { y: [0, -curso * escala, -curso * escala, 0] } : { y: 0 }}
          transition={ativo ? { duration: 26, times: [0, 0.48, 0.55, 1], ease: "easeInOut", repeat: Infinity, repeatDelay: 1.5 } : { duration: 0.6 }}
        >
          <PaginaNoivas />
        </motion.div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Agendamento — celular com 5 passos (prévia conceitual)
// ────────────────────────────────────────────────────────────────────────────────────────────

const PASSOS = ["Conhece o trabalho", "Dados do casamento", "Escolhe um horário", "Agenda a reunião", "Recebe a confirmação"];

function Celular({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-[260px] rounded-[2.4rem] border border-white/15 bg-[#0f0f0f] p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ${className}`}>
      <div className="relative h-[540px] overflow-hidden rounded-[1.9rem] bg-[#f6f1ea] text-[#2a211c]">
        <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-[#0f0f0f]" />
        {children}
      </div>
    </div>
  );
}

function BotaoNk({ children, onClick, claro = false }: { children: ReactNode; onClick?: () => void; claro?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-11 w-full items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
        claro ? "border border-[#2a211c]/30 hover:border-[#2a211c]" : "bg-[#2a211c] text-[#f6f1ea] hover:bg-[#3a2e27]"
      }`}
    >
      {children}
    </button>
  );
}

export function DemoAgendamento() {
  const [passo, setPasso] = useState(0);
  const [dia, setDia] = useState<number | null>(null);
  const [horario, setHorario] = useState<number | null>(null);
  const [nome, setNome] = useState("");
  const id = useId();
  const ir = (p: number) => setPasso(Math.max(0, Math.min(PASSOS.length - 1, p)));
  const podeAvancar = passo !== 2 || (dia !== null && horario !== null);
  const diasExemplo = [4, 6, 11, 13, 18, 20, 25, 27];

  const telas: ReactNode[] = [
    <div key="0" className="flex h-full flex-col pt-10">
      <p className={`px-5 text-[22px] leading-tight ${SERIF}`}>Nicole Kaspary</p>
      <p className="px-5 text-[9px] uppercase tracking-[0.24em] text-[#8b7765]">Noivas</p>
      <div className="mt-4 grid grid-cols-2 gap-1 px-5">
        <Foto className="col-span-2 aspect-[16/10]" legenda="Portfólio" />
        <Foto className="aspect-square" tom="bg-[#ded2c3]" legenda="Detalhe" />
        <Foto className="aspect-square" tom="bg-[#d8cbbb]" legenda="Prévia" />
      </div>
      <p className={`mt-4 px-5 text-[15px] leading-snug ${SERIF}`}>Planejamento de beleza do primeiro encontro ao grande dia.</p>
      <div className="mt-auto p-5">
        <BotaoNk onClick={() => ir(1)}>Agendar reunião</BotaoNk>
      </div>
    </div>,
    <div key="1" className="flex h-full flex-col px-5 pt-10">
      <p className="text-[9px] uppercase tracking-[0.24em] text-[#8b7765]">Passo 1 de 3</p>
      <p className={`mt-2 text-[20px] leading-tight ${SERIF}`}>Conte sobre o teu casamento.</p>
      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#2a211c]/55">Teu nome</span>
          <input
            id={`${id}-nome`}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Digite para testar"
            className="mt-1 w-full border-b border-[#2a211c]/30 bg-transparent py-1.5 text-[14px] outline-none placeholder:text-[#2a211c]/30 focus:border-[#2a211c]"
          />
        </label>
        {["Data do casamento", "Cidade e local", "Horário da cerimônia", "Como conheceu meu trabalho"].map((c) => (
          <div key={c}>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#2a211c]/55">{c}</span>
            <div className="mt-1 h-7 border-b border-[#2a211c]/30" />
          </div>
        ))}
      </div>
      <div className="mt-auto pb-5">
        <BotaoNk onClick={() => ir(2)}>Continuar</BotaoNk>
      </div>
    </div>,
    <div key="2" className="flex h-full flex-col px-5 pt-10">
      <p className="text-[9px] uppercase tracking-[0.24em] text-[#8b7765]">Passo 2 de 3</p>
      <p className={`mt-2 text-[20px] leading-tight ${SERIF}`}>Escolha um dia e um horário.</p>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px]">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
          <span key={i} className="pb-1 text-[9px] text-[#2a211c]/40">
            {d}
          </span>
        ))}
        {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
          const livre = diasExemplo.includes(d);
          const sel = dia === d;
          return (
            <button
              key={d}
              type="button"
              disabled={!livre}
              onClick={() => {
                setDia(d);
                setHorario(null);
              }}
              className={`flex aspect-square items-center justify-center transition-colors ${
                sel ? "bg-[#2a211c] text-[#f6f1ea]" : livre ? "bg-[#e6dccf] hover:bg-[#d8cbbb]" : "text-[#2a211c]/25"
              }`}
              aria-label={livre ? `Dia ${d} (exemplo)` : `Dia ${d} indisponível no exemplo`}
            >
              {d}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {dia !== null && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid grid-cols-3 gap-1">
            {[1, 2, 3].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorario(h)}
                className={`min-h-9 border text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  horario === h ? "border-[#2a211c] bg-[#2a211c] text-[#f6f1ea]" : "border-[#2a211c]/20 hover:border-[#2a211c]"
                }`}
              >
                Horário {dois(h)}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-3 text-[9px] uppercase tracking-[0.16em] text-[#2a211c]/40">Dias e horários ilustrativos</p>
      <div className="mt-auto pb-5">
        <button
          type="button"
          disabled={!podeAvancar}
          onClick={() => ir(3)}
          className="flex min-h-11 w-full items-center justify-center bg-[#2a211c] text-[11px] uppercase tracking-[0.2em] text-[#f6f1ea] transition-opacity disabled:opacity-30"
        >
          Continuar
        </button>
      </div>
    </div>,
    <div key="3" className="flex h-full flex-col px-5 pt-10">
      <p className="text-[9px] uppercase tracking-[0.24em] text-[#8b7765]">Passo 3 de 3</p>
      <p className={`mt-2 text-[20px] leading-tight ${SERIF}`}>Confirme a tua reunião.</p>
      <dl className="mt-5 divide-y divide-[#2a211c]/10 border-y border-[#2a211c]/10 text-[12px]">
        {[
          ["Com", "Nicole Kaspary"],
          ["Noiva", nome.trim() || "Teu nome"],
          ["Dia", dia ? `Dia ${dia} (exemplo)` : "—"],
          ["Horário", horario ? `Horário ${dois(horario)}` : "—"],
          ["Formato", "Videochamada · Google Meet"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-2.5">
            <dt className="text-[#2a211c]/50">{k}</dt>
            <dd className="truncate text-right">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto pb-5">
        <BotaoNk onClick={() => ir(4)}>Agendar reunião</BotaoNk>
      </div>
    </div>,
    <div key="4" className="flex h-full flex-col items-center justify-center px-6 text-center">
      <motion.span
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="flex size-14 items-center justify-center rounded-full bg-[#2a211c] text-[#f6f1ea]"
      >
        <Check className="size-6" />
      </motion.span>
      <p className={`mt-5 text-[22px] leading-tight ${SERIF}`}>Reunião agendada{nome.trim() ? `, ${nome.trim().split(" ")[0]}` : ""}.</p>
      <div className="mt-5 w-full space-y-2 text-left text-[11px]">
        {["Convite adicionado ao Google Agenda", "Link do Google Meet enviado por e-mail", "A Nicole recebe as informações do casamento"].map((t, i) => (
          <motion.p
            key={t}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.15 }}
            className="flex items-center gap-2 border-b border-[#2a211c]/10 pb-2"
          >
            <Check className="size-3 shrink-0 text-[#8b7765]" />
            {t}
          </motion.p>
        ))}
      </div>
      <button type="button" onClick={() => { setPasso(0); setDia(null); setHorario(null); }} className="mt-6 text-[10px] uppercase tracking-[0.2em] text-[#2a211c]/50 underline-offset-4 hover:underline">
        Recomeçar demonstração
      </button>
    </div>,
  ];

  return (
    <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10">
      <Celular>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={passo}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="absolute inset-0"
          >
            {telas[passo]}
          </motion.div>
        </AnimatePresence>
      </Celular>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">Agendamento · prévia conceitual</p>
        <ol className="mt-4 border-t border-white/15">
          {PASSOS.map((p, i) => (
            <li key={p}>
              <button
                type="button"
                onClick={() => ir(i)}
                aria-current={passo === i ? "step" : undefined}
                className={`flex w-full items-center gap-4 border-b border-white/15 py-3 text-left transition-colors ${passo === i ? "text-white" : "text-white/45 hover:text-white/80"}`}
              >
                <span className="font-mono text-[11px]">{dois(i + 1)}</span>
                <span className="flex-1 text-[15px]">{p}</span>
                <motion.span
                  className="h-px bg-white"
                  initial={false}
                  animate={{ width: passo === i ? 28 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => ir(passo - 1)} disabled={passo === 0} className="flex size-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white disabled:opacity-30" aria-label="Passo anterior">
            <ArrowLeft className="size-4" />
          </button>
          <button type="button" onClick={() => ir(passo + 1)} disabled={passo === PASSOS.length - 1 || !podeAvancar} className="flex size-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white disabled:opacity-30" aria-label="Próximo passo">
            <ArrowRight className="size-4" />
          </button>
        </div>
        <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/45">
          Integração definitiva com Calendly ou solução equivalente, conectada ao Google Agenda e ao Google Meet. Nenhum agendamento real é feito
          nesta proposta.
        </p>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Jornada comercial das noivas
// ────────────────────────────────────────────────────────────────────────────────────────────

export function Jornada({
  etapas,
  destaque = [],
  tom = "escuro",
  vertical = false,
}: {
  etapas: readonly string[];
  destaque?: number[];
  tom?: "escuro" | "claro";
  vertical?: boolean;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.3 });
  const c =
    tom === "escuro"
      ? { linha: "border-white/20", num: "text-white/40", forte: "text-white", fraco: "text-white/70", cheio: "bg-white", vazio: "border border-white/60 bg-[#0a0a0a]" }
      : { linha: "border-black/20", num: "text-black/40", forte: "text-black", fraco: "text-black/65", cheio: "bg-black", vazio: "border border-black/50 bg-[#f4f3f1]" };
  const cols = etapas.length > 6 ? "lg:grid-cols-7" : "lg:grid-cols-6";
  return (
    <ol ref={ref} className={`relative grid grid-cols-1 ${vertical ? "" : `sm:grid-cols-4 ${cols}`}`}>
      {etapas.map((e, i) => (
        <motion.li
          key={e}
          initial={false}
          animate={{ opacity: v ? 1 : 0.15, y: v ? 0 : 8 }}
          transition={{ duration: 0.45, delay: v ? i * 0.12 : 0, ease: EASE }}
          className={`relative flex items-center gap-3 border-l py-2.5 pl-4 ${c.linha} ${
            vertical ? "" : "sm:flex-col sm:items-start sm:gap-2 sm:border-l-0 sm:border-t sm:py-0 sm:pb-4 sm:pl-0 sm:pr-3 sm:pt-4"
          }`}
        >
          <span
            className={`absolute -left-[4.5px] top-1/2 size-2 -translate-y-1/2 rounded-full ${vertical ? "" : "sm:-top-[4.5px] sm:left-0 sm:translate-y-0"} ${destaque.includes(i) ? c.cheio : c.vazio}`}
          />
          <span className={`font-mono text-[10px] ${c.num}`}>{dois(i + 1)}</span>
          <span className={`text-[14px] leading-snug ${destaque.includes(i) ? c.forte : c.fraco}`}>{e}</span>
        </motion.li>
      ))}
    </ol>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Site de formandas — demonstração interativa + prévia da mensagem
// ────────────────────────────────────────────────────────────────────────────────────────────

let proximoId = 3;
const EVENTOS_INICIAIS: Evento[] = [
  { id: 1, data: "", horario: "", servico: "express", cabelo: true },
  { id: 2, data: "", horario: "", servico: "blindada", cabelo: false },
];

export function DemoFormandas() {
  const [eventos, setEventos] = useState<Evento[]>(EVENTOS_INICIAIS);
  const [aviso, setAviso] = useState(false);
  const id = useId();
  const total = totalMaquiagens(eventos);
  const atualizar = (eid: number, campo: Partial<Evento>) => setEventos((l) => l.map((e) => (e.id === eid ? { ...e, ...campo } : e)));
  const adicionar = () => setEventos((l) => (l.length >= 6 ? l : [...l, { id: proximoId++, data: "", horario: "", servico: null, cabelo: false }]));
  const remover = (eid: number) => setEventos((l) => (l.length <= 1 ? l : l.filter((e) => e.id !== eid)));
  const mensagem = mensagemFormanda(eventos);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Site (identidade da Nicole) */}
      <div className={`${MARFIM} text-[#2a211c] lg:col-span-7`}>
        <div className="flex items-baseline justify-between border-b border-[#2a211c]/10 px-5 py-4 sm:px-7">
          <span className={`text-[20px] ${SERIF}`}>Nicole Kaspary</span>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#8b7765]">Formandas</span>
        </div>

        <div className="px-5 py-6 sm:px-7">
          <p className={`text-[26px] leading-tight sm:text-[30px] ${SERIF}`}>Monte a tua solicitação.</p>
          {/* Serviços */}
          <ul className="mt-5 grid grid-cols-1 gap-px bg-[#2a211c]/10 sm:grid-cols-3">
            {PROPOSTA_NICOLE.formandas.map((s) => (
              <li key={s.id} className={`${MARFIM} p-4`}>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8b7765]">{s.nome}</p>
                <p className={`mt-1 text-[26px] leading-none tabular-nums ${SERIF}`}>{brl(s.valor)}</p>
                <p className="mt-2 text-[12px] leading-snug text-[#2a211c]/60">{s.descricao}</p>
              </li>
            ))}
          </ul>

          {/* Eventos */}
          <ol className="mt-6 space-y-3">
            <AnimatePresence initial={false}>
              {eventos.map((e, i) => (
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="border border-[#2a211c]/15 bg-white/50"
                >
                  <div className="flex items-center justify-between border-b border-[#2a211c]/10 px-4 py-2.5">
                    <span className="text-[11px] uppercase tracking-[0.2em]">Evento {dois(i + 1)}</span>
                    {eventos.length > 1 && (
                      <button type="button" onClick={() => remover(e.id)} className="flex size-8 items-center justify-center text-[#2a211c]/50 hover:text-[#2a211c]" aria-label={`Remover evento ${dois(i + 1)}`}>
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 p-4">
                    <label className="block">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#2a211c]/55">Data</span>
                      <input
                        type="date"
                        value={e.data}
                        onChange={(ev) => atualizar(e.id, { data: ev.target.value })}
                        className="mt-1 h-10 w-full min-w-0 border-b border-[#2a211c]/30 bg-transparent text-[14px] outline-none focus:border-[#2a211c]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#2a211c]/55">Horário pretendido</span>
                      <input
                        type="time"
                        value={e.horario}
                        onChange={(ev) => atualizar(e.id, { horario: ev.target.value })}
                        className="mt-1 h-10 w-full min-w-0 border-b border-[#2a211c]/30 bg-transparent text-[14px] outline-none focus:border-[#2a211c]"
                      />
                    </label>
                    <fieldset className="col-span-2">
                      <legend className="text-[10px] uppercase tracking-[0.16em] text-[#2a211c]/55">Maquiagem</legend>
                      <div className="mt-1.5 grid grid-cols-3 gap-1">
                        {PROPOSTA_NICOLE.formandas.map((s) => (
                          <label key={s.id} className="relative">
                            <input
                              type="radio"
                              name={`${id}-servico-${e.id}`}
                              checked={e.servico === s.id}
                              onChange={() => atualizar(e.id, { servico: s.id })}
                              className="peer sr-only"
                            />
                            <span className="flex min-h-11 cursor-pointer flex-col items-center justify-center border border-[#2a211c]/20 px-1 text-center text-[11px] leading-tight transition-colors hover:border-[#2a211c] peer-checked:border-[#2a211c] peer-checked:bg-[#2a211c] peer-checked:text-[#f6f1ea] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#2a211c]">
                              {s.nome.replace("Maquiagem ", "")}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="col-span-2 flex items-center justify-between gap-3">
                      <span className="text-[12px]">Interesse em cabelo?</span>
                      <div className="flex" role="group" aria-label={`Interesse em cabelo no evento ${dois(i + 1)}`}>
                        {[true, false].map((c) => (
                          <button
                            key={String(c)}
                            type="button"
                            aria-pressed={e.cabelo === c}
                            onClick={() => atualizar(e.id, { cabelo: c })}
                            className={`min-h-9 min-w-14 border px-3 text-[11px] uppercase tracking-[0.14em] transition-colors first:border-r-0 ${
                              e.cabelo === c ? "border-[#2a211c] bg-[#2a211c] text-[#f6f1ea]" : "border-[#2a211c]/25"
                            }`}
                          >
                            {c ? "Sim" : "Não"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
          <button
            type="button"
            onClick={adicionar}
            disabled={eventos.length >= 6}
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 border border-dashed border-[#2a211c]/35 text-[11px] uppercase tracking-[0.2em] transition-colors hover:border-[#2a211c] disabled:opacity-40"
          >
            <Plus className="size-4" /> Adicionar evento
          </button>

          <div className="mt-6 flex items-end justify-between gap-4 border-t border-[#2a211c] pt-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#2a211c]/60">Total das maquiagens</span>
            <motion.span key={total} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`text-[34px] leading-none tabular-nums ${SERIF}`}>
              {brl(total)}
            </motion.span>
          </div>
          {eventos.some((e) => e.cabelo) && (
            <p className="mt-2 text-[12px] leading-snug text-[#2a211c]/60">
              Cabelo realizado por profissionais parceiras: valor e disponibilidade confirmados depois. Não entra no total.
            </p>
          )}
          <button
            type="button"
            onClick={() => setAviso(true)}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 bg-[#2a211c] text-[11px] uppercase tracking-[0.2em] text-[#f6f1ea]"
          >
            <WhatsappIcon className="size-4" /> Enviar solicitação pelo WhatsApp
          </button>
          <AnimatePresence>
            {aviso && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-2 text-center text-[12px] text-[#2a211c]/60" role="status">
                Demonstração: nesta proposta nada é enviado. Veja ao lado a mensagem que chegaria.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Prévia da mensagem */}
      <div className="flex flex-col bg-[#efeae2] text-[#111b21] lg:col-span-5">
        <div className="flex items-center gap-3 bg-[#f0f2f5] px-4 py-3">
          <span className={`flex size-9 items-center justify-center rounded-full bg-[#2a211c] text-[15px] text-[#f6f1ea] ${SERIF}`}>N</span>
          <div>
            <p className="text-[14px] font-medium">Nicole Kaspary</p>
            <p className="text-[11px] text-[#667781]">Prévia da mensagem recebida</p>
          </div>
        </div>
        <div className="flex flex-1 items-start justify-end p-4 sm:p-5">
          <motion.div
            layout
            transition={{ duration: 0.3, ease: EASE }}
            className="relative max-w-[92%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3.5 pb-5 pt-2.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
          >
            <pre className="whitespace-pre-wrap break-words font-sans text-[13px] leading-[1.45]">{mensagem}</pre>
            <span className="absolute bottom-1 right-2.5 text-[10px] text-[#667781]">agora ✓✓</span>
          </motion.div>
        </div>
        <p className="px-5 pb-4 text-[11px] leading-snug text-[#667781]">
          Solicitação, não reserva: a Nicole confirma datas e horários depois. Sem calendário, checkout ou pagamento de sinal nesta etapa.
        </p>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Referências de produção (vídeos reais da Procreating)
// ────────────────────────────────────────────────────────────────────────────────────────────

export function Referencias({ abrir }: { abrir: (v: Referencia) => void }) {
  const refs = PROPOSTA_NICOLE.referencias;
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-12">
      {refs.map((v, i) => {
        const vertical = v.formato === "vertical";
        const destaque = i === 0;
        const span = destaque ? "col-span-2 aspect-video lg:col-span-8" : vertical ? "aspect-[4/5] lg:col-span-4 lg:aspect-auto" : "aspect-[4/5] lg:col-span-4 lg:aspect-video";
        return (
          <motion.button
            key={v.src}
            type="button"
            onClick={() => abrir(v)}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            aria-label={`Assistir: ${v.titulo} (referência de produção Procreating)`}
            className={`group relative block overflow-hidden bg-black text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${span}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={v.poster}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            />
            <span className="absolute inset-0 bg-black/25 transition-colors duration-500 group-hover:bg-black/10" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(to_top,rgba(0,0,0,0.75),transparent)]" aria-hidden="true" />
            <span
              className={`absolute right-3 top-3 flex items-center justify-center rounded-full border border-white/60 text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-black ${destaque ? "size-14 sm:right-5 sm:top-5" : "size-10"}`}
            >
              <Play className={`${destaque ? "size-5" : "size-4"} translate-x-[1px]`} />
            </span>
            <span className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
              <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/65 sm:text-[10px]">{v.categoria}</span>
              <span className={`mt-1 block text-white ${destaque ? "font-display text-xl font-light tracking-tight sm:text-3xl" : "text-[13px] leading-snug sm:text-sm"}`}>{v.titulo}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
