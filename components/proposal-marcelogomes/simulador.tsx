"use client";

import { useId, useMemo, useState } from "react";
import { WhatsappIcon } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { PROPOSTA_MARCELO } from "./config";
import { brl, lerReais, mensagemFechamento, reaisSemSimbolo, resumoFechamento, simular, type Arredondamento, type Modalidade } from "./pagamento";

/**
 * Simulador comercial de pagamento (PIX · cartão · PIX + cartão). Só simula: não cobra, não pede
 * dados bancários. Taxas e valores vêm de `config.ts`; o cálculo, de `pagamento.ts`.
 * Sem props, usa a proposta GETESP; outras propostas passam a própria configuração em `cfg`.
 */

export type ConfigSimulador = {
  projeto: string;
  investimento: { valor: number };
  taxasCartao: Record<number, number>;
  contato: { whatsapp: string; destinatario: string };
  avisoPagamento: string;
  arredondamento?: Arredondamento;
  /** Rótulo da linha-base no detalhamento (padrão: "Investimento original"). */
  rotuloBase?: string;
};

const MODALIDADES: { id: Modalidade; n: string; rotulo: string }[] = [
  { id: "pix", n: "01", rotulo: "PIX à vista" },
  { id: "cartao", n: "02", rotulo: "Cartão de crédito" },
  { id: "combinado", n: "03", rotulo: "PIX + cartão" },
];


function Linha({ rotulo, valor, forte = false }: { rotulo: string; valor: string; forte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-black/10 py-3">
      <dt className="text-sm text-black/60">{rotulo}</dt>
      <dd className={`text-right tabular-nums ${forte ? "text-lg font-medium text-black" : "text-sm text-black/80"}`}>{valor}</dd>
    </div>
  );
}

export function SimuladorPagamento({ cfg = PROPOSTA_MARCELO }: { cfg?: ConfigSimulador }) {
  const base = cfg.investimento.valor;
  const PARCELAS = useMemo(
    () =>
      Object.keys(cfg.taxasCartao)
        .map(Number)
        .sort((a, b) => a - b),
    [cfg.taxasCartao],
  );
  const id = useId();
  const [modalidade, setModalidade] = useState<Modalidade>("pix");
  const [parcelas, setParcelas] = useState(12);
  const [entradaTexto, setEntradaTexto] = useState(reaisSemSimbolo(100_000));

  const entradaLida = lerReais(entradaTexto);
  const erroEntrada =
    modalidade !== "combinado"
      ? null
      : entradaLida === null
        ? "Informe o valor da entrada via PIX."
        : Number.isNaN(entradaLida)
          ? "Digite um valor válido, por exemplo 1.500,00."
          : entradaLida > base
            ? `A entrada não pode ser maior que ${brl(base)}.`
            : null;

  const s = useMemo(
    () =>
      simular({
        modalidade,
        base,
        parcelas,
        entradaPix: erroEntrada ? 0 : (entradaLida ?? 0),
        taxas: cfg.taxasCartao,
        arredondamento: cfg.arredondamento,
      }),
    [modalidade, base, parcelas, entradaLida, erroEntrada, cfg.taxasCartao, cfg.arredondamento],
  );
  const valido = !erroEntrada;
  const mostraParcelas = modalidade !== "pix" && !(modalidade === "combinado" && valido && s.soPix);

  return (
    <div className="bg-white text-[#0a0a0a]">
      {/* Modalidade */}
      <fieldset className="border-b border-black/10">
        <legend className="sr-only">Forma de pagamento</legend>
        <div className="grid grid-cols-3">
          {MODALIDADES.map((m) => (
            <label key={m.id} className="relative cursor-pointer border-r border-black/10 last:border-r-0">
              <input
                type="radio"
                name={`${id}-modalidade`}
                value={m.id}
                checked={modalidade === m.id}
                onChange={() => setModalidade(m.id)}
                className="peer sr-only"
              />
              <span className="flex min-h-[4.5rem] flex-col justify-between gap-2 px-3 py-3 transition-colors peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-black sm:min-h-20 sm:px-5 sm:py-4 text-black/70">
                <span className="font-mono text-[10px] tracking-[0.2em] opacity-60">{m.n}</span>
                <span className="text-[13px] font-medium leading-tight sm:text-sm">{m.rotulo}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="p-5 sm:p-8">
        {/* Entrada via PIX */}
        {modalidade === "combinado" && (
          <div>
            <label htmlFor={`${id}-entrada`} className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">
              Entrada via PIX
            </label>
            <div className={`mt-3 flex items-center border-b-2 transition-colors ${erroEntrada ? "border-[#c62828]" : "border-black focus-within:border-black"}`}>
              <span className="pr-2 font-display text-2xl font-light text-black/50">R$</span>
              <input
                id={`${id}-entrada`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                enterKeyHint="done"
                value={entradaTexto}
                onChange={(e) => setEntradaTexto(e.target.value.replace(/[^\d.,]/g, ""))}
                onBlur={() => {
                  if (entradaLida !== null && !Number.isNaN(entradaLida) && entradaLida <= base) setEntradaTexto(reaisSemSimbolo(entradaLida));
                }}
                aria-invalid={!!erroEntrada}
                aria-describedby={`${id}-entrada-ajuda`}
                className="min-w-0 flex-1 bg-transparent py-2 font-display text-[2rem] font-light tabular-nums tracking-tight outline-none"
              />
            </div>
            <p id={`${id}-entrada-ajuda`} className={`mt-2 text-sm ${erroEntrada ? "text-[#c62828]" : "text-black/55"}`} aria-live="polite">
              {erroEntrada ??
                (s.soPix
                  ? "Com a entrada integral, o pagamento é feito somente via PIX."
                  : `Saldo no cartão: ${brl(s.saldoLiquido)} + taxa do parcelamento.`)}
            </p>
          </div>
        )}

        {/* Parcelas */}
        {mostraParcelas && (
          <fieldset className={modalidade === "combinado" ? "mt-8" : ""}>
            <legend className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">
              {modalidade === "combinado" ? "Saldo no cartão em" : "Parcelas no cartão"}
            </legend>
            <div className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
              {PARCELAS.map((n) => (
                <label key={n} className="relative">
                  <input
                    type="radio"
                    name={`${id}-parcelas`}
                    value={n}
                    checked={parcelas === n}
                    onChange={() => setParcelas(n)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 cursor-pointer items-center justify-center border border-black/15 font-mono text-sm transition-colors hover:border-black peer-checked:border-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black">
                    {n}x
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {/* Resultado */}
        <div className={modalidade === "pix" ? "" : "mt-8"} aria-live="polite">
          {!valido ? null : s.soPix ? (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">PIX à vista</p>
              <p className="mt-2 font-display text-[clamp(2.4rem,7vw,3.5rem)] font-light leading-none tracking-tight tabular-nums">{brl(base)}</p>
              <p className="mt-3 text-sm text-black/60">Pagamento à vista, sem acréscimos.</p>
            </div>
          ) : (
            <div>
              <p className="font-display text-[clamp(1.9rem,6vw,3rem)] font-light leading-none tracking-tight">
                {s.parcelas}x de{" "}
                <span className="tabular-nums">
                  {new Set(s.valoresParcelas).size > 1 ? "≈ " : ""}
                  {brl(s.parcelaAprox)}
                </span>
              </p>
              {s.modalidade === "combinado" && (
                <p className="mt-2 text-sm text-black/60">
                  + entrada de <span className="tabular-nums">{brl(s.entradaPix)}</span> via PIX
                </p>
              )}
              <dl className="mt-6">
                <Linha rotulo={cfg.rotuloBase ?? "Investimento original"} valor={brl(s.base)} />
                {s.modalidade === "combinado" && <Linha rotulo="Entrada via PIX" valor={brl(s.entradaPix)} />}
                <Linha rotulo={s.modalidade === "combinado" ? `Saldo no cartão (${s.parcelas}x)` : `Cartão (${s.parcelas}x)`} valor={brl(s.brutoCartao)} />
                <Linha rotulo="Acréscimo do parcelamento" valor={brl(s.acrescimo)} />
                <Linha rotulo="Total a pagar" valor={brl(s.totalCliente)} forte />
              </dl>
              {new Set(s.valoresParcelas).size > 1 && (
                <p className="mt-2 text-xs text-black/45">As parcelas podem variar alguns centavos para que a soma feche o total.</p>
              )}
            </div>
          )}
        </div>

        {/* CTA */}
        {valido && (
          <p className="mt-8 border-l-2 border-black pl-3 text-sm leading-snug text-black/70" aria-live="polite">
            Ao clicar, você envia: <span className="text-black">“Quero fechar {resumoFechamento(s).replace(/R\$ /g, "R$\u00a0")}.”</span>
          </p>
        )}
        <a
          href={valido ? whatsappHref(cfg.contato.whatsapp, mensagemFechamento(s, cfg.contato.destinatario, cfg.projeto)) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!valido}
          onClick={(e) => {
            if (!valido) e.preventDefault();
          }}
          className={`${valido ? "mt-4" : "mt-8"} flex min-h-14 w-full items-center justify-center gap-3 px-6 text-center text-base font-medium transition-colors ${
            valido ? "bg-black text-white hover:bg-black/85" : "cursor-not-allowed bg-black/15 text-black/40"
          }`}
        >
          <WhatsappIcon className="size-5 shrink-0" />
          Escolher forma de pagamento
        </a>
        <p className="mt-4 text-xs leading-relaxed text-black/50">{cfg.avisoPagamento}</p>
      </div>
    </div>
  );
}
