"use client";

import { useId, useState, type FormEvent } from "react";
import { TAXI, linkTelefone, linkWhatsapp, montarMensagem, telefoneLegivel, type Pedido } from "./config";

const VAZIO: Pedido = { origem: "", destino: "", data: "", horario: "", observacoes: "" };

function Campo({ id, rotulo, dica, children }: { id: string; rotulo: string; dica?: string; children: React.ReactNode }) {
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
 * Pedido de corrida: monta uma mensagem estruturada e abre o WhatsApp do profissional. Não pede
 * diagnóstico nem dado de saúde. Sem número confirmado, mostra a mensagem pronta para copiar.
 */
export function Formulario() {
  const id = useId();
  const [p, setP] = useState<Pedido>(VAZIO);
  const [pronta, setPronta] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const muda = (k: keyof Pedido) => (e: { target: { value: string } }) => setP((v) => ({ ...v, [k]: e.target.value }));
  const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const tel = linkTelefone();

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const msg = montarMensagem(p);
    const link = linkWhatsapp(msg);
    setCopiado(false);
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
      setPronta(null);
    } else setPronta(msg);
  };

  const copiar = async () => {
    if (!pronta) return;
    try {
      await navigator.clipboard.writeText(pronta);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };

  const entrada =
    "min-h-14 w-full border border-[var(--preto)]/45 bg-white px-4 text-[17px] text-[var(--preto)] transition-colors focus:border-[var(--preto)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--preto)]";

  return (
    <div className="bg-[var(--papel)] p-5 text-[var(--preto)] sm:p-8 lg:p-10">
      <form onSubmit={enviar} className="grid gap-6" aria-describedby={`${id}-sobre`}>
        <p id={`${id}-sobre`} className="text-[15px] leading-relaxed text-[var(--tinta-suave)]">
          Preencha o trajeto. A mensagem chega pronta no WhatsApp para você revisar e enviar.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <Campo id={`${id}-origem`} rotulo="Origem">
            <input id={`${id}-origem`} name="origem" required autoComplete="street-address" className={entrada} value={p.origem} onChange={muda("origem")} placeholder="Endereço ou ponto de referência" />
          </Campo>
          <Campo id={`${id}-destino`} rotulo="Destino">
            <input id={`${id}-destino`} name="destino" required className={entrada} value={p.destino} onChange={muda("destino")} placeholder="Endereço ou ponto de referência" />
          </Campo>
          <Campo id={`${id}-data`} rotulo="Data">
            <input id={`${id}-data`} name="data" type="date" required min={hoje} className={entrada} value={p.data} onChange={muda("data")} />
          </Campo>
          <Campo id={`${id}-horario`} rotulo="Horário">
            <input id={`${id}-horario`} name="horario" type="time" required className={entrada} value={p.horario} onChange={muda("horario")} />
          </Campo>
        </div>
        <Campo id={`${id}-obs`} rotulo="Observações sobre o transporte (opcional)" dica="Por exemplo: embarque com cadeira de rodas dobrável, acompanhante, local de parada. Não é preciso informar diagnóstico.">
          <textarea id={`${id}-obs`} name="observacoes" rows={4} aria-describedby={`${id}-obs-dica`} className={`${entrada} py-3`} value={p.observacoes} onChange={muda("observacoes")} />
        </Campo>
        <button type="submit" className="tx-acao w-full justify-between bg-[var(--preto)] text-[var(--papel)] sm:w-auto">
          <span>Agendar pelo WhatsApp</span>
          <span aria-hidden="true" className="tx-seta">
            →
          </span>
        </button>
      </form>

      <div aria-live="polite" className="empty:hidden">
        {pronta && (
          <div className="mt-8 border-t border-[var(--preto)]/20 pt-6">
            <p className="text-[15px] font-semibold">O número de WhatsApp ainda está em confirmação.</p>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--tinta-suave)]">Sua mensagem está pronta. Copie e envie assim que o contato for publicado.</p>
            <pre className="mt-4 whitespace-pre-wrap bg-white p-4 font-sans text-[15px] leading-relaxed">{pronta}</pre>
            <button type="button" onClick={copiar} className="tx-acao mt-4 border border-current">
              <span>{copiado ? "Mensagem copiada" : "Copiar mensagem"}</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-8 border-t border-[var(--preto)]/20 pt-6 text-[15px] leading-relaxed">
        Prefere ligar?{" "}
        {tel && TAXI.telefone ? (
          <a href={tel} className="font-semibold underline decoration-2 underline-offset-4">
            {telefoneLegivel(TAXI.telefone)}
          </a>
        ) : (
          <span className="text-[var(--tinta-suave)]">Telefone em confirmação.</span>
        )}
      </p>
    </div>
  );
}
