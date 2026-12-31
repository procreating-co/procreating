"use client";

import { useId, useState } from "react";
import { rastrear } from "./base";
import { CIDADES, CURSOS_PUBLICADOS } from "./dados";
import { linkWhatsapp } from "./cronograma";

const TIPOS = ["Hospital", "Clínica", "Empresa", "Escola", "Outra instituição"] as const;

/** Monta o pedido de proposta para a equipe (sem gravar nada): o WhatsApp recebe um pedido completo. */
export function montarProposta(p: { tipo: string; cidade: string; temas: string[]; pessoas: string; periodo: string }) {
  const partes = [`Olá! Quero pedir uma proposta de treinamento da GETESP para ${p.tipo === "Outra instituição" ? "a minha instituição" : `a equipe de ${p.tipo === "Escola" ? "uma escola" : `um(a) ${p.tipo.toLowerCase()}`}`}${p.cidade ? ` em ${p.cidade}` : ""}.`];
  if (p.temas.length) partes.push(`Tema: ${p.temas.join(", ")}.`);
  if (p.pessoas.trim()) partes.push(`Pessoas na equipe: ${p.pessoas.trim()}.`);
  if (p.periodo.trim()) partes.push(`Período desejado: ${p.periodo.trim()}.`);
  return partes.join(" ");
}

export function Proposta({ tipoInicial = "Hospital" }: { tipoInicial?: (typeof TIPOS)[number] }) {
  const [tipo, setTipo] = useState<string>(tipoInicial);
  const [cidade, setCidade] = useState("");
  const [temas, setTemas] = useState<string[]>(tipoInicial === "Escola" ? ["Primeiros Socorros Pediátricos"] : []);
  const [pessoas, setPessoas] = useState("");
  const [periodo, setPeriodo] = useState("");
  const ids = { cidade: useId(), pessoas: useId(), periodo: useId() };
  const msg = montarProposta({ tipo, cidade, temas, pessoas, periodo });
  const wa = linkWhatsapp(msg);
  const alternar = (t: string) => setTemas((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">Instituição</legend>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((t) => (
              <button key={t} type="button" className="ge-chip" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">Tema</legend>
          <div className="flex flex-wrap gap-2">
            {CURSOS_PUBLICADOS.map((c) => (
              <button key={c.id} type="button" className="ge-chip" aria-pressed={temas.includes(c.titulo)} onClick={() => alternar(c.titulo)}>
                {c.titulo}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.cidade} className="mb-1 block text-[15px] font-semibold">
              Cidade
            </label>
            <input id={ids.cidade} list={`${ids.cidade}-l`} value={cidade} onChange={(e) => setCidade(e.target.value)} className="ge-campo" autoComplete="address-level2" />
            <datalist id={`${ids.cidade}-l`}>
              {CIDADES.map((c) => (
                <option key={c.id} value={c.nome} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor={ids.pessoas} className="mb-1 block text-[15px] font-semibold">
              Pessoas <span className="font-normal ge-suave">(aproximado)</span>
            </label>
            <input id={ids.pessoas} inputMode="numeric" value={pessoas} onChange={(e) => setPessoas(e.target.value.slice(0, 20))} className="ge-campo" />
          </div>
        </div>
        <div>
          <label htmlFor={ids.periodo} className="mb-1 block text-[15px] font-semibold">
            Período desejado
          </label>
          <input id={ids.periodo} value={periodo} onChange={(e) => setPeriodo(e.target.value.slice(0, 80))} placeholder="Ex.: março, sábados" className="ge-campo" />
        </div>
      </div>
      <div>
        <p className="text-[13px] font-semibold ge-suave">Mensagem que vai para a GETESP</p>
        <p className="ge-balao mt-2" aria-live="polite">
          {msg}
        </p>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" data-v="reservar" className="ge-btn mt-5 w-full" onClick={() => rastrear("getesp_corporate_inquiry_click", { tipo, temas: temas.join(",") })}>
            Enviar pedido de proposta
          </a>
        )}
        <p className="ge-legenda mt-3">Abre o WhatsApp da GETESP com a mensagem acima. Nada é enviado antes de você tocar em enviar na conversa.</p>
      </div>
    </div>
  );
}
