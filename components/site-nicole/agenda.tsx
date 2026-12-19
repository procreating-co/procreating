"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AGENDA, CALENDLY_URL, MARCA } from "./conteudo";
import { abrirCamada, fecharCamada, prenderFoco } from "./camadas";

/**
 * Agendamento C3 — Calendly oficial.
 *  · pop-up: `BotaoAgendar` (hero, cabeçalho, rodapé) abre o calendário sem sair da página;
 *  · inline: o bloco de agendamento incorpora o mesmo calendário ao se aproximar da tela.
 * URL real: `NEXT_PUBLIC_NICOLE_CALENDLY_URL` (a mesma da LP, validada como https://calendly.com).
 * Sem ela: nenhum calendário simulado; os botões levam ao bloco de agendamento, que informa
 * com clareza que a agenda online está sendo conectada.
 */
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
type CalendlyApi = { initInlineWidget: (o: { url: string; parentElement: HTMLElement; resize?: boolean }) => void };
type Estado = "carregando" | "pronto" | "falha";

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

export const urlCalendly = (base: string) => {
  const u = new URL(base);
  u.searchParams.set("hide_gdpr_banner", "1");
  u.searchParams.set("background_color", "ffffff");
  u.searchParams.set("text_color", "000000");
  u.searchParams.set("primary_color", "920929");
  return u.toString();
};

/** CTA de agendamento: com Calendly abre o pop-up; sem ele, é um link comum para o bloco de agendamento. */
export function BotaoAgendar({ origem, className, children }: { origem: string; className?: string; children: ReactNode }) {
  return (
    <a className={className} href="#agendamento" data-agendar={CALENDLY_URL ? origem : undefined}>
      {children}
    </a>
  );
}

function useCalendly() {
  const alvo = useRef<HTMLDivElement>(null);
  const iniciado = useRef(false);
  const [estado, setEstado] = useState<Estado>("carregando");
  const iniciar = useCallback(async () => {
    if (!CALENDLY_URL || iniciado.current || !alvo.current) return;
    iniciado.current = true;
    try {
      await carregarScript();
      (window as Window & { Calendly?: CalendlyApi }).Calendly!.initInlineWidget({ url: urlCalendly(CALENDLY_URL), parentElement: alvo.current, resize: false });
    } catch {
      iniciado.current = false;
      setEstado("falha");
    }
  }, []);
  // Pronto quando o iframe do Calendly carrega (ou ele avisa por mensagem). Sem resposta em 25 s,
  // oferece abrir em nova aba — mas continua escutando: se o calendário chegar depois, aparece.
  useEffect(() => {
    const el = alvo.current;
    if (!el) return;
    const pronto = () => setEstado("pronto");
    const onMsg = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && typeof e.data?.event === "string" && /event_type_viewed|profile_page_viewed|date_and_time_selected/.test(e.data.event)) pronto();
    };
    const ligar = () => el.querySelector("iframe")?.addEventListener("load", () => window.setTimeout(pronto, 400), { once: true });
    const mo = new MutationObserver(ligar);
    mo.observe(el, { childList: true, subtree: true });
    window.addEventListener("message", onMsg);
    const t = window.setInterval(() => {
      if (iniciado.current) setEstado((s) => (s === "carregando" ? "falha" : s));
    }, 25000);
    return () => {
      mo.disconnect();
      window.removeEventListener("message", onMsg);
      window.clearInterval(t);
    };
  }, []);
  return { alvo, estado, iniciar };
}

function Aviso({ estado }: { estado: Estado }) {
  if (estado === "pronto") return null;
  return (
    <div className="sn-cal__aviso" aria-live="polite">
      {estado === "carregando" ? (
        <>
          <span className="sn-cal__barra" aria-hidden="true" />
          <p>Carregando os horários disponíveis.</p>
        </>
      ) : (
        <>
          <p>O calendário não pôde ser exibido aqui.</p>
          <a className="sn-link" href={urlCalendly(CALENDLY_URL!)} target="_blank" rel="noopener noreferrer">
            Abrir a agenda em nova aba
          </a>
        </>
      )}
    </div>
  );
}

/** Bloco de agendamento: Calendly inline, montado quando a seção se aproxima. */
export function AgendaInline() {
  const { alvo, estado, iniciar } = useCalendly();
  useEffect(() => {
    if (!CALENDLY_URL || !alvo.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (void iniciar(), io.disconnect()), { rootMargin: "800px" });
    io.observe(alvo.current);
    return () => io.disconnect();
  }, [alvo, iniciar]);

  if (!CALENDLY_URL)
    return (
      <div className="sn-cal sn-cal--off" role="status">
        <p className="sn-cal__status">Agenda online</p>
        <p className="sn-cal__titulo">{AGENDA.indisponivel.titulo}</p>
        <p className="sn-cal__texto">{AGENDA.indisponivel.texto}</p>
      </div>
    );
  return (
    <div className="sn-cal">
      <div ref={alvo} className="sn-cal__widget" />
      <Aviso estado={estado} />
    </div>
  );
}

/** Pop-up do Calendly — só existe quando há URL real. */
export function AgendaPopup() {
  if (!CALENDLY_URL) return null;
  return <Popup />;
}

function Popup() {
  const dlg = useRef<HTMLDialogElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const { alvo, estado, iniciar } = useCalendly();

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
      <div className="sn-pop__barra">
        <p id="sn-pop-t">Reunião com {MARCA.nome}</p>
        <button type="button" className="sn-pop__fechar" onClick={fechar} autoFocus>
          Fechar
        </button>
      </div>
      <div className="sn-cal sn-cal--pop">
        <div ref={alvo} className="sn-cal__widget" />
        <Aviso estado={estado} />
      </div>
    </dialog>
  );
}
