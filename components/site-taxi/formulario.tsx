"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { EMPRESA, PEDIDO_VAZIO, linkTelefone, linkWhatsapp, montarMensagem, telefoneLegivel, type Pedido } from "./config";

function Campo({ id, rotulo, dica, children }: { id: string; rotulo: string; dica?: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-[15px] font-semibold">
        {rotulo}
      </label>
      {children}
      {dica && (
        <p id={`${id}-dica`} className="text-[14px] leading-snug text-[var(--tinta-suave)]">
          {dica}
        </p>
      )}
    </div>
  );
}

/**
 * Pedido de orçamento: monta uma mensagem organizada e abre o WhatsApp principal da empresa. Não
 * pede diagnóstico nem dado de saúde. O envio não confirma a corrida: a equipe responde com
 * disponibilidade, condições e valor.
 */
export function Formulario() {
  const id = useId();
  const [p, setP] = useState<Pedido>(PEDIDO_VAZIO);
  const [aberto, setAberto] = useState(false);
  const muda = (k: keyof Pedido) => (e: { target: { value: string } }) => setP((v) => ({ ...v, [k]: e.target.value }));
  const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    window.open(linkWhatsapp(montarMensagem(p)), "_blank", "noopener,noreferrer");
    setAberto(true);
  };

  const entrada =
    "min-h-14 w-full border border-[var(--preto)]/45 bg-white px-4 text-[17px] text-[var(--preto)] transition-colors focus:border-[var(--preto)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--preto)]";

  return (
    <div className="bg-[var(--papel)] p-5 text-[var(--preto)] sm:p-8 lg:p-10">
      <form onSubmit={enviar} className="grid gap-6" aria-describedby={`${id}-sobre`}>
        <p id={`${id}-sobre`} className="text-[15px] leading-relaxed text-[var(--tinta-suave)]">
          Preencha o trajeto. A mensagem abre pronta no WhatsApp da equipe para você revisar e enviar.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <Campo id={`${id}-origem`} rotulo="Origem">
            <input id={`${id}-origem`} name="origem" required autoComplete="street-address" className={entrada} value={p.origem} onChange={muda("origem")} placeholder="Endereço ou ponto de referência" />
          </Campo>
          <Campo id={`${id}-destino`} rotulo="Destino">
            <input id={`${id}-destino`} name="destino" required className={entrada} value={p.destino} onChange={muda("destino")} placeholder="Endereço, hospital, cidade…" />
          </Campo>
          <Campo id={`${id}-data`} rotulo="Data">
            <input id={`${id}-data`} name="data" type="date" required min={hoje} className={entrada} value={p.data} onChange={muda("data")} />
          </Campo>
          <Campo id={`${id}-horario`} rotulo="Horário">
            <input id={`${id}-horario`} name="horario" type="time" required className={entrada} value={p.horario} onChange={muda("horario")} />
          </Campo>
        </div>
        <Campo id={`${id}-acomp`} rotulo="Acompanhantes">
          <div className="relative">
            <select id={`${id}-acomp`} name="acompanhantes" className={`${entrada} appearance-none pr-12`} value={p.acompanhantes} onChange={muda("acompanhantes")}>
              <option value="">Selecione</option>
              <option value="nenhum">Nenhum</option>
              <option value="1">1 acompanhante</option>
              <option value="2">2 acompanhantes</option>
            </select>
            <span aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 size-2.5 -translate-y-2/3 rotate-45 border-b-2 border-r-2 border-[var(--preto)]" />
          </div>
        </Campo>
        <Campo id={`${id}-emb`} rotulo="Necessidades do embarque (opcional)" dica="Por exemplo: escadas na saída ou na chegada, espera para o retorno, necessidade de cadeira de rodas da empresa.">
          <textarea id={`${id}-emb`} name="embarque" rows={3} aria-describedby={`${id}-emb-dica`} className={`${entrada} py-3`} value={p.embarque} onChange={muda("embarque")} />
        </Campo>
        <Campo id={`${id}-obs`} rotulo="Observações (opcional)" dica="Não é preciso informar diagnóstico nem dados de saúde.">
          <textarea id={`${id}-obs`} name="observacoes" rows={3} aria-describedby={`${id}-obs-dica`} className={`${entrada} py-3`} value={p.observacoes} onChange={muda("observacoes")} />
        </Campo>
        <button type="submit" className="tx-acao w-full justify-between bg-[var(--preto)] text-[var(--papel)] sm:w-auto">
          <span>Agendar pelo WhatsApp</span>
          <span aria-hidden="true" className="tx-seta">
            →
          </span>
        </button>
        <p className="text-[14px] leading-snug text-[var(--tinta-suave)]">O envio da mensagem não confirma a corrida. A equipe responde com disponibilidade, condições e orçamento.</p>
      </form>

      <div aria-live="polite">
        {aberto && (
          <p className="mt-6 border-l-[3px] border-[var(--preto)] pl-4 text-[15px] leading-relaxed">
            O WhatsApp foi aberto em outra aba com a sua mensagem. Se não abriu,{" "}
            <a href={linkWhatsapp(montarMensagem(p))} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-2 underline-offset-4">
              toque aqui
            </a>
            .
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-2 border-t border-[var(--preto)]/20 pt-6 text-[15px] leading-relaxed">
        <p>
          Prefere ligar?{" "}
          <a href={linkTelefone()} className="font-semibold underline decoration-2 underline-offset-4">
            {telefoneLegivel(EMPRESA.whatsapp)}
          </a>{" "}
          ou{" "}
          <a href={linkTelefone(EMPRESA.whatsapp2)} className="font-semibold underline decoration-2 underline-offset-4">
            {telefoneLegivel(EMPRESA.whatsapp2)}
          </a>
        </p>
        <p className="text-[var(--tinta-suave)]">{EMPRESA.horarios.map((h) => `${h.dias}: ${h.como.toLowerCase()}`).join(" · ")}</p>
      </div>
    </div>
  );
}
