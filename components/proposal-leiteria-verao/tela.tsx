"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { ROTULO, dois } from "@/components/proposal-leiteria/estilo";
import { CLIPES, LANCAMENTO, CAMPANHA, type NomeClipe } from "./config";

/** Clipe mudo: só baixa quando a tela se aproxima e só toca enquanto está em cena. */
function Clipe({ nome, ativo, perto, className = "" }: { nome: NomeClipe; ativo: boolean; perto: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (ativo) v.play().catch(() => {});
    else v.pause();
  }, [ativo, perto]);
  const c = CLIPES[nome];
  return (
    <video
      ref={ref}
      src={perto ? c.src : undefined}
      poster={perto ? c.poster : undefined}
      muted
      loop
      playsInline
      preload={perto ? "auto" : "none"}
      disablePictureInPicture
      tabIndex={-1}
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  );
}

/** Uma cena: duração em ms e o que se vê. `ativa` controla clipes e textos. */
type Cena = { ms: number; ver: (c: { ativa: boolean; perto: boolean }) => ReactNode };

const letreiro = "font-display font-light leading-[0.98] tracking-tight text-[clamp(1.9rem,8.6cqw,2.6rem)]";

const Cartela = ({ ativa, children }: { ativa: boolean; children: ReactNode }) => (
  <div className="absolute inset-0 grid place-items-center bg-[#050505] px-[10%] text-center text-white">
    <p className={`${letreiro} lv-letreiro`} data-ativa={ativa}>
      {children}
    </p>
  </div>
);

/** 01 Spoiler: planos fechados, meia-luz e a pergunta no ar. */
const SPOILER: Cena[] = [
  { ms: 2300, ver: (c) => <Clipe nome="fogo" ativo={c.ativa} perto={c.perto} className="brightness-[0.85]" /> },
  { ms: 1500, ver: (c) => <Clipe nome="garrafa" ativo={c.ativa} perto={c.perto} className="brightness-[0.8]" /> },
  {
    ms: 2200,
    ver: (c) => (
      <>
        <Clipe nome="palmeira" ativo={c.ativa} perto={c.perto} />
        <p className={`${letreiro} lv-letreiro absolute inset-x-[9%] top-[24%] text-center text-white`} data-ativa={c.ativa}>
          Atlântida.
        </p>
      </>
    ),
  },
  { ms: 1400, ver: (c) => <Clipe nome="burger" ativo={c.ativa} perto={c.perto} className="scale-125 brightness-[0.5]" /> },
  { ms: 2900, ver: (c) => <Cartela ativa={c.ativa}>Tem alguma coisa chegando.</Cartela> },
];

/** 02 Preparação: a tela se divide conforme os processos se somam. */
const faixas: { nome: NomeClipe; foco: string }[] = [
  { nome: "chopp", foco: "object-[50%_60%]" },
  { nome: "pizza", foco: "object-[50%_70%]" },
  { nome: "grelha", foco: "object-center" },
];
const Faixas = ({ n, ativa, perto }: { n: number; ativa: boolean; perto: boolean }) => (
  <div className="absolute inset-0 flex flex-col gap-[3px] bg-[#050505]">
    {faixas.map((f, i) => (
      <div key={f.nome} className="relative min-h-0 overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ flexGrow: i < n ? 1 : 0, flexBasis: 0 }}>
        <Clipe nome={f.nome} ativo={ativa && i < n} perto={perto} className={f.foco} />
      </div>
    ))}
  </div>
);

/** 03 Lançamento: impacto, promessa e assinatura com o que ainda será confirmado. */
const LANCAR: Cena[] = [
  { ms: 1700, ver: (c) => <Clipe nome="burger" ativo={c.ativa} perto={c.perto} /> },
  { ms: 1600, ver: (c) => <Clipe nome="fatia" ativo={c.ativa} perto={c.perto} /> },
  { ms: 2000, ver: (c) => <Clipe nome="bar" ativo={c.ativa} perto={c.perto} /> },
  {
    ms: 3400,
    ver: (c) => (
      <>
        <Clipe nome="surfe" ativo={c.ativa} perto={c.perto} className="brightness-[0.7]" />
        <p className={`${letreiro} lv-letreiro absolute inset-x-[9%] bottom-[17%] text-white`} data-ativa={c.ativa}>
          O sabor do verão tem encontro marcado em Atlântida.
        </p>
      </>
    ),
  },
  {
    ms: 3600,
    ver: () => (
      <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] px-[9%] text-center text-white">
        <span className="size-[34%] rounded-full bg-[#fbc02d] [aspect-ratio:1]" style={{ height: "auto" }} />
        <span className={`${letreiro} mt-[12%]`}>{CAMPANHA.local}</span>
        <span className="mt-[7%] border border-dashed border-white/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/80">{LANCAMENTO.operacao ?? "Marca a confirmar"}</span>
        <span className="mt-2 border border-dashed border-white/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/80">{LANCAMENTO.abertura ?? "Data a confirmar"}</span>
      </div>
    ),
  },
];

export type Filme = "spoiler" | "preparacao" | "lancamento";

/** `fixa`: a cena mostrada quando a pessoa prefere menos movimento. */
const ROTEIRO: Record<Filme, { fixa: number; titulo: string; cenas: Cena[] | null }> = {
  spoiler: { fixa: 4, titulo: "Spoiler", cenas: SPOILER },
  preparacao: { fixa: 3, titulo: "Preparação", cenas: null },
  lancamento: { fixa: 3, titulo: "Lançamento", cenas: LANCAR },
};
const MS_PREPARACAO = [1800, 1500, 1500, 3400];

/**
 * Tela vertical (9:16) com um estudo animado do filme: ritmo, enquadramento e letreiros.
 * Não é o filme: a legenda diz de onde vêm as imagens.
 */
export function Tela({ filme, n, tom = "escuro" }: { filme: Filme; n: number; tom?: "escuro" | "claro" }) {
  const ref = useRef<HTMLDivElement>(null);
  const perto = useEmVista(ref, { uma: true, margem: "600px", limiar: 0 });
  const visivel = useEmVista(ref, { limiar: 0.3 });
  const { fixa, titulo, cenas } = ROTEIRO[filme];
  const ms = cenas ? cenas.map((c) => c.ms) : MS_PREPARACAO;
  const total = ms.length;
  const [cena, setCena] = useState(0);
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    if (prefereMenosMovimento()) {
      setCena(fixa);
      setPausado(true);
    }
  }, [fixa]);
  const tocando = visivel && !pausado;
  const duracao = ms[cena];
  useEffect(() => {
    if (!tocando) return;
    const id = window.setTimeout(() => setCena((c) => (c + 1) % total), duracao);
    return () => window.clearTimeout(id);
  }, [tocando, cena, duracao, total]);

  const claro = tom === "claro";
  return (
    <figure className="m-0 mx-auto w-full max-w-[380px]">
      <div ref={ref} className="relative aspect-[9/16] overflow-hidden bg-[#050505] text-white ring-1 ring-white/15 [container-type:inline-size]">
        <div aria-hidden="true">
          {cenas ? (
            cenas.map((c, i) => (
              <div key={i} className={`absolute inset-0 ${i === cena ? "" : "invisible"}`}>
                {c.ver({ ativa: i === cena && tocando, perto })}
              </div>
            ))
          ) : (
            <>
              <Faixas n={Math.min(cena + 1, 3)} ativa={tocando} perto={perto} />
              <div className={`absolute inset-0 grid content-end bg-black/55 px-[9%] pb-[19%] transition-opacity duration-500 ${cena === 3 ? "opacity-100" : "opacity-0"}`}>
                <p className={`${letreiro} lv-letreiro`} data-ativa={cena === 3}>
                  O verão está chegando. E por aqui, ele já começou.
                </p>
              </div>
            </>
          )}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 pb-8 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/85">
            <span className="flex items-center gap-2">
              <i className="lv-rec" data-ativo={tocando} />
              Rec {dois(n)}
            </span>
            <span>
              Cena {dois(cena + 1)}/{dois(total)}
            </span>
          </div>
          <div className="absolute inset-x-4 bottom-4 right-16 flex h-11 items-center gap-1">
            {ms.map((d, i) => (
              <span key={i} className="relative h-px overflow-hidden bg-white/30" style={{ flexGrow: d, flexBasis: 0 }}>
                <span
                  className="absolute inset-0 origin-left bg-white"
                  style={{ transform: `scaleX(${i < cena || (i === cena && tocando) ? 1 : 0})`, transition: i === cena && tocando ? `transform ${d}ms linear` : "none" }}
                />
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPausado((p) => !p)}
          aria-label={`${pausado ? "Reproduzir" : "Pausar"} o estudo do filme ${titulo}`}
          className="absolute bottom-4 right-3 grid size-11 place-items-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <span aria-hidden="true" className={pausado ? "lv-play" : "lv-pause"} />
        </button>
      </div>
      <figcaption className={`mt-3 ${ROTULO} !text-[10px] !tracking-[0.14em] leading-relaxed ${claro ? "text-black/65" : "text-white/55"}`}>
        Referência de linguagem · Banco de vídeo
      </figcaption>
    </figure>
  );
}
