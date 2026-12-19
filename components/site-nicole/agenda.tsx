"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AGENDA, CALENDLY_URL, MARCA } from "./conteudo";
import { abrirCamada, fecharCamada, prenderFoco } from "./camadas";

/**
 * Agendamento C3 — Calendly oficial em dois formatos:
 *  · pop-up: qualquer elemento com `data-agendar="<origem>"` (CTA do hero e do cabeçalho);
 *  · inline: o bloco 07, carregado quando se aproxima da tela.
 * A URL vem da LP existente (`NEXT_PUBLIC_NICOLE_CALENDLY_URL`, validada como https://calendly.com).
 * Sem ela, os dois formatos mostram o aviso de configuração pendente — nunca um link inventado.
 */
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
type CalendlyApi = { initInlineWidget: (o: { url: string; parentElement: HTMLElement; resize?: boolean }) => void };
type Estado = "pendente" | "carregando" | "pronto" | "falha";

let promessa: Promise<void> | null = null;
function carregarScript(): Promise<void> {
  if ((window as Window & { Calendly?: CalendlyApi }).Calendly) return Promise.resolve();
  if (promessa) return promessa;
  promessa = new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = WIDGET_JS;
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => {
      promessa = null;
      erro(new Error("calendly"));
    };
    document.head.appendChild(s);
  });
  return promessa;
}

export const urlCalendly = (base: string, escuro: boolean) => {
  const u = new URL(base);
  u.searchParams.set("hide_gdpr_banner", "1");
  if (escuro) {
    u.searchParams.set("background_color", "000000");
    u.searchParams.set("text_color", "ffffff");
    u.searchParams.set("primary_color", "f3a5d1");
  } else u.searchParams.set("primary_color", "920929");
  return u.toString();
};

/** Monta o widget oficial dentro de `alvo` e acompanha o estado pelas mensagens do Calendly. */
function useCalendly(escuro: boolean) {
  const alvo = useRef<HTMLDivElement>(null);
  const iniciado = useRef(false);
  const [estado, setEstado] = useState<Estado>(CALENDLY_URL ? "carregando" : "pendente");
  const iniciar = useCallback(async () => {
    if (!CALENDLY_URL || iniciado.current || !alvo.current) return;
    iniciado.current = true;
    try {
      await carregarScript();
      (window as Window & { Calendly?: CalendlyApi }).Calendly!.initInlineWidget({ url: urlCalendly(CALENDLY_URL, escuro), parentElement: alvo.current, resize: false });
    } catch {
      iniciado.current = false;
      setEstado("falha");
    }
  }, [escuro]);
  useEffect(() => {
    if (estado !== "carregando" || !iniciado.current) return;
    const onMsg = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && typeof e.data?.event === "string" && /event_type_viewed|profile_page_viewed/.test(e.data.event)) setEstado("pronto");
    };
    window.addEventListener("message", onMsg);
    const t = window.setTimeout(() => setEstado((s) => (s === "carregando" ? "falha" : s)), 12000);
    return () => {
      window.removeEventListener("message", onMsg);
      window.clearTimeout(t);
    };
  });
  return { alvo, estado, iniciar };
}

function Estado({ estado, escuro }: { estado: Estado; escuro: boolean }) {
  if (estado === "pronto") return null;
  return (
    <div className="sn-cal__estado" aria-live="polite">
      {estado === "carregando" && (
        <>
          <p className="sn-cal__titulo">Carregando os horários disponíveis.</p>
          <span className="sn-cal__barra" aria-hidden="true" />
        </>
      )}
      {estado === "falha" && CALENDLY_URL && (
        <>
          <p className="sn-cal__titulo">O calendário não pôde ser exibido aqui.</p>
          <a className="sn-cta" href={urlCalendly(CALENDLY_URL, escuro)} target="_blank" rel="noopener noreferrer">
            Abrir a agenda em nova aba <span aria-hidden="true">↗</span>
          </a>
        </>
      )}
      {estado === "pendente" && (
        <>
          <p className="sn-pendente">Configuração pendente</p>
          <p className="sn-cal__titulo">{AGENDA.pendente.titulo}</p>
          <p className="sn-cal__texto">{AGENDA.pendente.texto}</p>
        </>
      )}
    </div>
  );
}

/** Bloco 07: Calendly inline, montado quando a seção se aproxima. */
export function AgendaInline() {
  const { alvo, estado, iniciar } = useCalendly(false);
  useEffect(() => {
    if (!CALENDLY_URL || !alvo.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (void iniciar(), io.disconnect()), { rootMargin: "600px" });
    io.observe(alvo.current);
    return () => io.disconnect();
  }, [alvo, iniciar]);
  return (
    <div className="sn-cal sn-cal--inline">
      {CALENDLY_URL && <div ref={alvo} className="sn-cal__widget" />}
      <Estado estado={estado} escuro={false} />
    </div>
  );
}

/** Pop-up C3: abre a partir de qualquer `[data-agendar]`. */
export function AgendaPopup() {
  const dlg = useRef<HTMLDialogElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const { alvo, estado, iniciar } = useCalendly(true);

  const abrir = useCallback(
    (el: HTMLElement | null) => {
      const d = dlg.current;
      if (!d || d.open) return;
      origem.current = el;
      d.showModal();
      abrirCamada("agenda");
      void iniciar();
    },
    [iniciar],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-agendar]");
      if (!el) return;
      e.preventDefault();
      abrir(el);
    };
    document.addEventListener("click", onClick);
    if (window.location.hash === "#agendar") abrir(null);
    return () => document.removeEventListener("click", onClick);
  }, [abrir]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => {
      fecharCamada();
      origem.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => prenderFoco(d, e);
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
    };
  }, []);

  const fechar = () => dlg.current?.close();
  return (
    <dialog ref={dlg} className="sn-pop" aria-labelledby="sn-pop-t" onClick={(e) => e.target === e.currentTarget && fechar()}>
      <div className="sn-pop__painel">
        <div className="sn-pop__barra">
          <p id="sn-pop-t">Reunião · {MARCA.nome}</p>
          <button type="button" className="sn-pop__fechar" onClick={fechar} autoFocus>
            Fechar
          </button>
        </div>
        <div className="sn-cal sn-cal--pop">
          {CALENDLY_URL && <div ref={alvo} className="sn-cal__widget" />}
          <Estado estado={estado} escuro />
          {estado === "pendente" && (
            <a className="sn-cta sn-cta--claro" href="#agendamento" onClick={fechar}>
              Ver o bloco de agendamento
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
