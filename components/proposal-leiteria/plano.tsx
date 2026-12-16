"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SectionLabel, WhatsappIcon } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { PROPOSTA_LEITERIA as CFG } from "./config";
import { EASE, ESCURO, H2, ROTULO, WRAP, dois } from "./estilo";
import { MARCAS } from "./marcas";
import {
  DESCONTO_PIX_PCT,
  MAX_PARCELAS,
  MESES_CONTRATO,
  MIN_PARCELAS,
  PRECO_HABITUAL,
  QTD_PISO,
  REELS_MES,
  brl,
  brlInteiro,
  calcularPlano,
  empresas,
  extenso,
  mensagemPlano,
  parcelar,
  pct,
  precoUnitario,
  type Forma,
  type Plano,
} from "./pagamento";

/**
 * PLANO — um único estado (marcas + outras marcas + forma de pagamento) para a página inteira:
 * números do projeto, simulador, economia, pagamento e mensagens do WhatsApp leem daqui.
 * Nenhum valor é escrito à mão: tudo sai de `calcularPlano` / `parcelar` (pagamento.ts).
 */
type Estado = {
  plano: Plano;
  incluida: (slug: string) => boolean;
  alternar: (slug: string) => void;
  outras: number;
  mudarOutras: (delta: number) => void;
  forma: Forma;
  setForma: (f: Forma) => void;
  parcelas: number;
  setParcelas: (n: number) => void;
  href: string;
};

const PlanoCtx = createContext<Estado | null>(null);

export function usePlano() {
  const v = useContext(PlanoCtx);
  if (!v) throw new Error("usePlano fora do PlanoProvider");
  return v;
}

export function PlanoProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([CFG.marcaInicial]);
  const [outras, setOutras] = useState(0);
  const [forma, setForma] = useState<Forma>("cartao");
  const [parcelas, setParcelas] = useState<number>(MAX_PARCELAS);

  const valor = useMemo<Estado>(() => {
    // na ordem da página, não na ordem dos cliques
    const nomes = MARCAS.filter((m) => slugs.includes(m.slug)).map((m) => m.nome);
    return {
      plano: calcularPlano(nomes.length + outras),
      incluida: (slug) => slugs.includes(slug),
      alternar: (slug) => {
        if (slug === CFG.marcaInicial) return;
        setSlugs((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));
      },
      outras,
      mudarOutras: (d) => setOutras((o) => Math.max(0, o + d)),
      forma,
      setForma,
      parcelas,
      setParcelas,
      href: whatsappHref(CFG.contato.whatsapp, mensagemPlano({ nomes, outras, forma, parcelas })),
    };
  }, [slugs, outras, forma, parcelas]);

  return <PlanoCtx.Provider value={valor}>{children}</PlanoCtx.Provider>;
}

/** Número que troca dígito a dígito (como um contador mecânico). */
function Rolo({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <span className={`-my-[0.1em] -mr-[0.06em] inline-flex overflow-hidden py-[0.1em] pr-[0.06em] tabular-nums ${className}`} aria-hidden="true">
      {texto.split("").map((c, k) => (
        <span key={k} className="relative inline-block">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={c}
              className="inline-block whitespace-pre"
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE, delay: k * 0.012 }}
            >
              {c}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

// ─── Escolha das marcas ─────────────────────────────────────────────────────────────────────

const LINHA = "flex min-h-[4.25rem] items-center gap-4 py-3 sm:gap-6";
const NOME = "flex-1 font-display text-[clamp(1.35rem,2.6vw,2.1rem)] font-light leading-none tracking-tight";

function Seletor() {
  const { incluida, alternar, outras, mudarOutras } = usePlano();
  return (
    <fieldset>
      <legend className={`${ROTULO} text-white/55`}>Escolha as marcas do projeto</legend>
      <ul className="mt-5 border-t border-white/15">
        {MARCAS.map((m, i) => {
          const fixa = m.slug === CFG.marcaInicial;
          const on = incluida(m.slug);
          return (
            <li key={m.slug} className="border-b border-white/15">
              <label
                className={`${LINHA} group ${fixa ? "" : "cursor-pointer"} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white`}
              >
                <input type="checkbox" className="sr-only" checked={on} disabled={fixa} onChange={() => alternar(m.slug)} aria-label={fixa ? `${m.nome}, marca inicial do projeto` : m.nome} />
                <span
                  aria-hidden="true"
                  className={`grid size-6 shrink-0 place-items-center border transition-colors duration-300 ${on ? "border-white bg-white text-black" : "border-white/35 text-white/60 group-hover:border-white group-hover:text-white"}`}
                >
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.4">
                    {on ? <path d="M2 6.4l2.6 2.6L10 3.4" /> : <path d="M6 2v8M2 6h8" />}
                  </svg>
                </span>
                <span className="hidden w-[2.2ch] font-mono text-[11px] text-white/45 sm:block" aria-hidden="true">
                  {dois(i + 1)}
                </span>
                <span className={`${NOME} transition-colors duration-300 ${on ? "text-white" : "text-white/50 group-hover:text-white/85"}`}>{m.nome}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-white/55" aria-hidden="true">
                  {fixa ? "Marca inicial" : on ? "Remover" : "Adicionar"}
                </span>
              </label>
            </li>
          );
        })}
        <li className={`${LINHA} border-b border-white/15`}>
          <span className={`${NOME} transition-colors duration-300 ${outras ? "text-white" : "text-white/50"}`}>
            Outra marca
            <span className="mt-2 block font-sans text-[13px] leading-snug tracking-normal text-white/50">Para novas operações do grupo, sem limite de quantidade.</span>
          </span>
          <span className="flex shrink-0 items-center" role="group" aria-label="Outras marcas">
            <button
              type="button"
              onClick={() => mudarOutras(-1)}
              disabled={!outras}
              aria-label="Remover outra marca"
              className="grid size-11 place-items-center border border-white/35 text-lg transition-colors hover:border-white disabled:opacity-30 disabled:hover:border-white/35"
            >
              −
            </button>
            <output className="w-11 text-center tabular-nums">{outras}</output>
            <button type="button" onClick={() => mudarOutras(1)} aria-label="Adicionar outra marca" className="grid size-11 place-items-center border border-white/35 text-lg transition-colors hover:border-white">
              +
            </button>
          </span>
        </li>
      </ul>
    </fieldset>
  );
}

/** Preço por empresa em destaque, com o habitual riscado quando há desconto. */
function Preco() {
  const { plano: p } = usePlano();
  const prox = calcularPlano(p.qtd + 1);
  const comDesconto = p.economiaMensal > 0;
  return (
    <div className="lg:sticky lg:top-24">
      <p className={`${ROTULO} flex items-baseline gap-2 text-white`}>
        <Rolo texto={dois(p.qtd)} className="font-display text-3xl font-light tracking-tight" />
        {p.qtd === 1 ? "marca" : "marcas"}
      </p>
      <p className="mt-7 text-[15px] text-white/55">
        Habitual:{" "}
        <span className="relative inline-block whitespace-nowrap tabular-nums">
          {brlInteiro(PRECO_HABITUAL)}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: comDesconto ? 1 : 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-x-[-4%] top-1/2 h-[2px] origin-left -rotate-3 bg-[#ff3b30]"
          />
        </span>{" "}
        por empresa/mês
      </p>
      <p className="mt-3 whitespace-nowrap font-display text-[clamp(3.8rem,8.4vw,7rem)] font-light leading-[0.9] tracking-tight">
        <Rolo texto={brlInteiro(p.unitario)} />
      </p>
      <p className="mt-3 text-lg text-white/75">por empresa/mês</p>

      <dl className="mt-9 border-t border-white/15">
        {[
          ["Investimento mensal", p.mensal],
          [`Investimento total em ${extenso(MESES_CONTRATO)} meses`, p.total],
        ].map(([r, v]) => (
          <div key={r} className="flex items-baseline justify-between gap-4 border-b border-white/15 py-4">
            <dt className="text-[15px] text-white/65">{r}</dt>
            <dd className="text-2xl font-light tracking-tight">
              <Rolo texto={brlInteiro(v as number)} />
              <span className="sr-only">{brlInteiro(v as number)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 min-h-[3.2em] text-[14px] leading-relaxed text-white/60">
        {prox.unitario < p.unitario
          ? `Com mais uma marca, cada empresa passa a ${brlInteiro(prox.unitario)} e o total mensal sobe ${brlInteiro(prox.mensal - p.mensal)}.`
          : `Melhor valor por empresa. Cada nova marca entra por ${brlInteiro(prox.mensal - p.mensal)} mensais.`}
      </p>
    </div>
  );
}

/** Escala real: a coluna cheia é o preço por empresa; o contorno acima dela é o que se economiza. */
function Escala() {
  const { plano: p } = usePlano();
  const atual = Math.min(p.qtd, QTD_PISO);
  const faixas = [
    { nome: "Valor habitual", quem: "1 marca", on: p.qtd === 1, col: "sm:col-span-1" },
    { nome: "Desconto progressivo", quem: `2 a ${QTD_PISO - 1} marcas`, on: p.qtd > 1 && p.qtd < QTD_PISO, col: "sm:col-span-3" },
    { nome: "Melhor valor por empresa", quem: `${QTD_PISO} ou mais`, on: p.qtd >= QTD_PISO, col: "sm:col-span-1" },
  ];
  return (
    <div className="mt-16 lg:mt-24">
      <p className="max-w-[34ch] font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-[1.2] tracking-tight">
        Quanto mais marcas entram no projeto, mais vantajoso fica o investimento individual.
      </p>
      <ol className="mt-10 grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Preço por empresa ao mês, conforme a quantidade de marcas">
        {Array.from({ length: QTD_PISO }, (_, k) => {
          const q = k + 1;
          const preco = precoUnitario(q);
          const on = q === atual;
          return (
            <li key={q} aria-current={on ? "step" : undefined}>
              <div className="relative h-32 border border-dashed border-white/20 sm:h-44" aria-hidden="true">
                <span
                  className={`absolute inset-x-0 bottom-0 transition-colors duration-500 ${on ? "bg-white" : q < atual ? "bg-white/35" : "bg-white/12"}`}
                  style={{ height: `${(preco / PRECO_HABITUAL) * 100}%` }}
                />
              </div>
              <p className={`mt-3 text-[12px] tabular-nums transition-colors duration-500 sm:text-[17px] ${on ? "text-white" : "text-white/50"}`}>
                <span className="sr-only sm:not-sr-only">R$ </span>
                {(preco / 100).toLocaleString("pt-BR")}
              </p>
              <p className={`mt-1 font-mono text-[10px] tracking-[0.1em] transition-colors duration-500 ${on ? "text-white" : "text-white/45"}`}>
                {q === QTD_PISO ? `${q}+` : q}
                <span className="hidden sm:inline"> {q === 1 ? "marca" : "marcas"}</span>
              </p>
            </li>
          );
        })}
      </ol>
      <ul className="mt-6 grid gap-x-3 gap-y-2 sm:grid-cols-5">
        {faixas.map((f) => (
          <li
            key={f.nome}
            className={`border-t pt-3 text-[13px] leading-snug transition-colors duration-500 ${f.col} ${f.on ? "border-white text-white" : "border-white/15 text-white/50"}`}
          >
            {f.quem}: {f.nome.toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Economia comercial: serviços pelo preço habitual × condição do grupo (nunca PIX × cartão). */
function Economia() {
  const { plano: p } = usePlano();
  const tem = p.economiaTotal > 0;
  // com uma marca ainda não há economia: mostramos, sem ambiguidade, o que a segunda traria
  const ref = tem ? p : calcularPlano(p.qtd + 1);
  const linhas = [
    { r: "Preço habitual", conta: `${p.qtd} × ${brlInteiro(PRECO_HABITUAL)}`, v: `${brlInteiro(p.habitualMensal)}/mês` },
    { r: "Condição Grupo Leiteria", conta: `${p.qtd} × ${brlInteiro(p.unitario)}`, v: `${brlInteiro(p.mensal)}/mês` },
    { r: "Economia mensal", conta: "", v: brlInteiro(p.economiaMensal) },
    { r: "Desconto", conta: "", v: pct(p.descontoPct) },
  ];
  return (
    <div className="mt-16 border-t border-white/15 pt-10 lg:mt-24 lg:pt-14" data-bloco="economia">
      <p className="font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-tight tracking-tight text-white/75">{tem ? "Você economiza" : "Com a segunda marca, você passa a economizar"}</p>
      <p
        className={`mt-2 whitespace-nowrap font-display text-[clamp(3.9rem,16.5vw,13rem)] font-light leading-[0.9] tracking-[-0.04em] transition-colors duration-500 ${tem ? "text-white" : "text-white/35"}`}
      >
        <Rolo texto={brlInteiro(ref.economiaTotal)} />
        <span className="sr-only">{brlInteiro(ref.economiaTotal)}</span>
      </p>
      <p className="mt-2 font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-tight tracking-tight text-white/75">em {extenso(MESES_CONTRATO)} meses.</p>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <p className="min-h-[5em] text-[17px] leading-relaxed text-white/70 lg:col-span-5">
          {tem
            ? `${pct(p.descontoPct)} de economia em comparação com a contratação individual das ${extenso(p.qtd)} contas pelo investimento habitual.`
            : `Com uma marca, vale o investimento habitual de ${brlInteiro(PRECO_HABITUAL)} mensais. O preço por empresa começa a cair a partir da segunda.`}
        </p>
        <dl className="lg:col-span-7">
          {linhas.map((l, i) => (
            <div key={l.r} className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/15 pb-4 ${i ? "pt-4" : ""}`}>
              <dt className="text-[15px] text-white/65">{l.r}</dt>
              <dd className="ml-auto text-right text-[17px] tabular-nums">
                {l.conta && <span className="mr-3 whitespace-nowrap text-[14px] text-white/45">{l.conta} =</span>}
                <span className="whitespace-nowrap">{l.v}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Entregas() {
  const { plano: p } = usePlano();
  return (
    <div className="mt-16 border-t border-white/15 pt-10 lg:mt-24 lg:pt-14" data-bloco="entregas">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
        <p className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-light leading-[1.05] tracking-tight lg:col-span-5">
          01 Reels por semana.
          <br />
          Para cada marca.
        </p>
        <dl className="grid grid-cols-2 gap-x-6 lg:col-span-7">
          {[
            { v: p.reelsMes, r: "Reels por mês", c: `${p.qtd} ${empresas(p.qtd)} × ${REELS_MES} Reels` },
            { v: p.reelsTotal, r: `Reels em ${extenso(MESES_CONTRATO)} meses`, c: `${REELS_MES * MESES_CONTRATO} Reels por empresa` },
          ].map((x) => (
            <div key={x.r} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 text-[15px] leading-snug text-white/75">
                {x.r}
                <span className="mt-1 block text-[13px] text-white/50">{x.c}</span>
              </dt>
              <dd className="font-display text-[clamp(3.4rem,8vw,6rem)] font-light leading-[0.9] tracking-tight">
                <Rolo texto={dois(x.v)} />
                <span className="sr-only">{x.v}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

// ─── Pagamento ──────────────────────────────────────────────────────────────────────────────

/** As duas formas, em uma frase cada. */
function Formas() {
  const { plano: p, parcelas } = usePlano();
  const c = parcelar(p.totalCartao, parcelas);
  const valor = "mt-5 whitespace-nowrap font-display text-[clamp(2.2rem,4.6vw,3.8rem)] font-light leading-none tracking-tight tabular-nums";
  return (
    <div className="grid grid-cols-1 gap-px bg-white/15">
      <div className="bg-[#0a0a0a] py-8">
        <p className="flex items-center gap-3">
          <span className="bg-white px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-black">PIX</span>
          <span className={`${ROTULO} text-white/55`}>À vista</span>
        </p>
        <p className={valor}>{brl(p.total)}</p>
        <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-white/65">{DESCONTO_PIX_PCT}% abaixo do total no cartão.</p>
      </div>
      <div className="bg-[#0a0a0a] py-8">
        <p className="flex items-center gap-3">
          <span className="border border-white/50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em]">Cartão</span>
          <span className={`${ROTULO} text-white/55`}>
            De {MIN_PARCELAS}x a {MAX_PARCELAS}x
          </span>
        </p>
        <p className={valor}>
          {c.n}x {brl(c.parcela)}
        </p>
        <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-white/65">
          Total no cartão: <span className="whitespace-nowrap tabular-nums text-white">{brl(p.totalCartao)}</span>. Parcelas fixas, sem juros adicionais sobre o total do cartão.
        </p>
      </div>
    </div>
  );
}

/** PIX ou cartão; no cartão, um único controle (2x–12x) com a régua de parcelas. */
function Pagamento() {
  const { plano: p, forma, setForma, parcelas: n, setParcelas, href } = usePlano();
  const c = parcelar(p.totalCartao, n);
  const pix = forma === "pix";
  return (
    <div className="bg-white text-[#0a0a0a]">
      <div className="flex items-center justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-8">
        <p className={`${ROTULO} text-black/55`}>Pagamento</p>
        <div role="radiogroup" aria-label="Forma de pagamento" className="relative grid grid-cols-2 rounded-full bg-black/[0.06] p-1">
          {(["pix", "cartao"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={forma === f}
              onClick={() => setForma(f)}
              className="relative z-10 min-h-9 rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:px-5"
              style={{ color: forma === f ? "#fff" : "rgba(0,0,0,0.65)" }}
            >
              {forma === f && <motion.span layoutId="lt-forma" className="absolute inset-0 -z-10 rounded-full bg-black" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              {f === "pix" ? "PIX" : "Cartão"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-6 pt-8 sm:px-8 sm:pt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">{pix ? "À vista" : `${n} parcelas`}</p>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-3 font-display text-[clamp(2.5rem,8vw,4.4rem)] font-light leading-none tracking-tight">
          {!pix && <Rolo texto={`${n}x`} className="text-black/35" />}
          <Rolo texto={brl(pix ? p.total : c.parcela)} />
          <span className="sr-only">{pix ? `${brl(p.total)} à vista no PIX` : `${n} parcelas de ${brl(c.parcela)}`}</span>
        </p>

        <AnimatePresence initial={false} mode="wait">
          {!pix ? (
            <motion.div key="c" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
              <div className="pt-8">
                <input
                  type="range"
                  min={MIN_PARCELAS}
                  max={MAX_PARCELAS}
                  step={1}
                  value={n}
                  onChange={(e) => setParcelas(Number(e.target.value))}
                  aria-label="Número de parcelas"
                  aria-valuetext={`${n} parcelas de ${brl(c.parcela)}`}
                  className="lt-parcelas w-full"
                  style={{ ["--p" as string]: (n - MIN_PARCELAS) / (MAX_PARCELAS - MIN_PARCELAS) }}
                />
                {/* Régua: cada traço é uma parcela */}
                <ol className="mt-3 grid grid-cols-12 gap-1" aria-hidden="true">
                  {Array.from({ length: MAX_PARCELAS }, (_, k) => (
                    <li key={k} className="flex flex-col items-center gap-1.5">
                      <motion.span
                        className="block h-6 w-full origin-bottom"
                        initial={false}
                        animate={{ backgroundColor: k < n ? "#0a0a0a" : "rgba(0,0,0,0.08)", scaleY: k < n ? 1 : 0.35 }}
                        transition={{ duration: 0.25, delay: k * 0.015 }}
                      />
                      <span className={`font-mono text-[9px] tabular-nums ${k + 1 === n ? "text-black" : "text-black/35"}`}>{k + 1}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 text-[13px] leading-relaxed text-black/60">
                  Parcelas fixas, sem juros adicionais sobre o total do cartão.
                  {c.ultima !== c.parcela && ` Última parcela de ${brl(c.ultima)}, por ajuste de centavos.`}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div key="p" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
              <p className="pt-6 text-[15px] leading-relaxed text-black/65">
                {DESCONTO_PIX_PCT}% abaixo do total no cartão, que é de <span className="whitespace-nowrap font-medium tabular-nums text-black">{brl(p.totalCartao)}</span>.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <dl className="mt-8 grid grid-cols-2 border-t border-black/10">
          <div className="border-r border-black/10 py-4 pr-4">
            <dt className="text-[13px] text-black/55">{pix ? "Total no PIX" : "Total no cartão"}</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">{brl(pix ? p.total : p.totalCartao)}</dd>
          </div>
          <div className="py-4 pl-4">
            <dt className="text-[13px] text-black/55">Contrato</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {p.qtd} {empresas(p.qtd)}, {MESES_CONTRATO} meses
            </dd>
          </div>
        </dl>
        {!pix && (
          <button
            type="button"
            onClick={() => setForma("pix")}
            className="mt-1 flex w-full items-center justify-between gap-3 border border-dashed border-black/25 px-4 py-3 text-left text-[13px] text-black/70 transition-colors hover:border-black hover:text-black"
          >
            <span>
              No PIX à vista: <span className="whitespace-nowrap font-medium tabular-nums text-black">{brl(p.total)}</span>
            </span>
            <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em]">−{DESCONTO_PIX_PCT}%</span>
          </button>
        )}

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex min-h-14 w-full items-center justify-center gap-3 bg-black px-6 text-center text-base font-medium text-white transition-colors hover:bg-black/85"
        >
          <WhatsappIcon className="size-5 shrink-0" />
          Conversar sobre esta condição
        </a>
        <p className="mt-4 text-xs leading-relaxed text-black/55">{CFG.avisoPagamento}</p>
      </div>
    </div>
  );
}

// ─── Seção 06 ───────────────────────────────────────────────────────────────────────────────

export function Investimento() {
  const { plano: p, forma, parcelas } = usePlano();
  const falado = `${p.qtd} ${empresas(p.qtd)}: ${brl(p.unitario)} por empresa ao mês, total mensal de ${brl(p.mensal)}. ${
    forma === "pix" ? `PIX de ${brl(p.total)}` : `Cartão em ${parcelas} vezes de ${brl(parcelar(p.totalCartao, parcelas).parcela)}`
  }.`;
  return (
    <section id="investimento" aria-labelledby="investimento-t" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="06">O valor e as possibilidades</SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 id="investimento-t" className={H2}>
              Quanto mais marcas, maior a oportunidade.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="space-y-5 text-[17px] leading-relaxed text-white/70 lg:col-span-5 lg:pt-3">
            <p className="text-white/90">
              Cada negócio tem sua própria personalidade. Mas quando diferentes marcas trabalham dentro de uma estratégia integrada, podemos compartilhar
              processos, otimizar produções e oferecer um investimento individual mais vantajoso.
            </p>
            <p>Nosso investimento habitual é de {brlInteiro(PRECO_HABITUAL)} mensais por empresa.</p>
            <p>
              Para o Grupo Leiteria, desenvolvemos uma condição especial que cresce junto com o projeto: quanto mais marcas participam, menor o investimento por
              negócio, mantendo uma produção semanal para cada uma.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-20 lg:mt-28">
          <p className="max-w-[20ch] font-display text-[clamp(1.9rem,4.4vw,3.8rem)] font-light leading-[1.05] tracking-tight">
            Vocês escolhem as marcas. Nós construímos o posicionamento.
          </p>
        </Reveal>

        <p className="sr-only" aria-live="polite" data-resumo>
          {falado}
        </p>

        <div id="simulador" className="relative mt-12 grid scroll-mt-8 grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Seletor />
            {/* Celular: o resultado acompanha a escolha */}
            <p className="sticky bottom-0 z-20 -mx-5 flex items-baseline justify-between gap-3 bg-white px-5 py-3.5 text-[13px] text-black sm:-mx-8 sm:px-8 lg:hidden" aria-hidden="true">
              <span className="tabular-nums">
                {p.qtd} {empresas(p.qtd)}
              </span>
              <span className="whitespace-nowrap font-medium">
                <Rolo texto={brlInteiro(p.unitario)} /> por empresa/mês
              </span>
            </p>
          </div>
          <div className="lg:col-span-5">
            <Preco />
          </div>
        </div>

        <Escala />
        <Economia />
        <Entregas />

        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-white/15 pt-10 lg:mt-24 lg:grid-cols-12 lg:gap-14 lg:pt-14">
          <div className="lg:col-span-6">
            <p className="max-w-[26ch] font-display text-[clamp(1.6rem,2.8vw,2.3rem)] font-light leading-[1.15] tracking-tight">
              No PIX, à vista. Ou no cartão, de {MIN_PARCELAS}x a {MAX_PARCELAS}x.
            </p>
            <div className="mt-8">
              <Formas />
            </div>
          </div>
          <div className="lg:col-span-6">
            <Pagamento />
          </div>
        </div>
      </div>
    </section>
  );
}
