"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AGENDAMENTO, CALENDLY_URL, CONTATO, CTA_PRINCIPAL, MARCA } from "./content";
import { track } from "./analytics";
import { abrirCamada, fecharCamada, prenderFoco } from "./overlay";
import { Arrow } from "./plate";

const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
const CALENDLY_ORIGIN = "https://calendly.com";

type CalendlyApi = {
  initInlineWidget: (o: { url: string; parentElement: HTMLElement; utm?: Record<string, string>; resize?: boolean }) => void;
};
type Estado = "indisponivel" | "carregando" | "pronto" | "falha";

let scriptPromise: Promise<void> | null = null;
function carregarScript(): Promise<void> {
  if ((window as Window & { Calendly?: CalendlyApi }).Calendly) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = WIDGET_JS;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("calendly"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** URL do Calendly com aparência coerente ao site (sem banner de cookies duplicado). */
function urlCalendly(base: string) {
  const u = new URL(base);
  u.searchParams.set("hide_gdpr_banner", "1");
  u.searchParams.set("background_color", "f4f4f2");
  u.searchParams.set("text_color", "080808");
  u.searchParams.set("primary_color", "080808");
  return u.toString();
}

/** UTMs da visita atual repassadas ao Calendly (atribuição sem dados pessoais). */
function utmsDaVisita(): Record<string, string> {
  const p = new URLSearchParams(window.location.search);
  const map: Record<string, string> = {
    utm_source: "utmSource",
    utm_medium: "utmMedium",
    utm_campaign: "utmCampaign",
    utm_content: "utmContent",
    utm_term: "utmTerm",
  };
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(map)) {
    const val = p.get(k);
    if (val) out[v] = val.slice(0, 100);
  }
  return out;
}

/**
 * Agendamento: qualquer elemento com `data-booking="<origem>"` abre esta camada (delegação de
 * clique — os CTAs continuam server-rendered e, sem JS, levam à seção #agendamento).
 * O script oficial do Calendly só é baixado na primeira abertura.
 * Conversão: `calendly.event_scheduled` (postMessage validado por origem, deduplicado).
 */
export function Booking() {
  const dlg = useRef<HTMLDialogElement>(null);
  const cal = useRef<HTMLDivElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const fonte = useRef("unknown");
  const iniciado = useRef(false);
  const agendados = useRef(new Set<string>());
  const [estado, setEstado] = useState<Estado>(CALENDLY_URL ? "carregando" : "indisponivel");
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    setInApp(/Instagram|FBAN|FBAV/i.test(navigator.userAgent));
  }, []);

  const iniciarCalendly = useCallback(async () => {
    if (!CALENDLY_URL || iniciado.current || !cal.current) return;
    iniciado.current = true;
    setEstado("carregando");
    try {
      await carregarScript();
      const api = (window as Window & { Calendly?: CalendlyApi }).Calendly;
      if (!api) throw new Error("calendly");
      api.initInlineWidget({ url: urlCalendly(CALENDLY_URL), parentElement: cal.current, utm: utmsDaVisita(), resize: false });
    } catch {
      iniciado.current = false;
      setEstado("falha");
    }
  }, []);

  // Se o widget não responder (ex.: navegador interno bloqueando o iframe), oferece a página oficial.
  useEffect(() => {
    if (estado !== "carregando" || !CALENDLY_URL) return;
    const t = window.setTimeout(() => setEstado((e) => (e === "carregando" ? "falha" : e)), 12000);
    return () => window.clearTimeout(t);
  }, [estado]);

  const abrir = useCallback(
    (src: string, el: HTMLElement | null) => {
      const d = dlg.current;
      if (!d || d.open) return;
      origem.current = el;
      fonte.current = src;
      track("booking_cta_click", { source: src });
      d.showModal();
      abrirCamada("booking");
      if (CALENDLY_URL) {
        track("calendly_open", { source: src });
        void iniciarCalendly();
      }
    },
    [iniciarCalendly],
  );

  // Delegação: [data-booking]
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-booking]");
      if (!el) return;
      e.preventDefault();
      abrir(el.dataset.booking || "unknown", el);
    };
    document.addEventListener("click", onClick);
    // Link direto para #agendar abre a camada
    if (window.location.hash === "#agendar") abrir("deeplink", null);
    return () => document.removeEventListener("click", onClick);
  }, [abrir]);

  // Mensagens do Calendly
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== CALENDLY_ORIGIN) return;
      const data = e.data as { event?: string; payload?: { event?: { uri?: string } } } | null;
      const ev = data?.event;
      if (typeof ev !== "string" || !ev.startsWith("calendly.")) return;
      if (ev === "calendly.event_type_viewed" || ev === "calendly.profile_page_viewed") setEstado("pronto");
      else if (ev === "calendly.date_and_time_selected") track("calendly_date_selected", { source: fonte.current });
      else if (ev === "calendly.event_scheduled") {
        const id = data?.payload?.event?.uri || "agendamento";
        if (agendados.current.has(id)) return;
        agendados.current.add(id);
        track("appointment_scheduled", { source: fonte.current });
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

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
  const wa = CONTATO.whatsapp ? `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}` : null;

  return (
    <dialog ref={dlg} className="nk-book" aria-labelledby="nk-book-title" onClick={(e) => e.target === e.currentTarget && fechar()}>
      <div className="nk-book__panel">
        <div className="nk-book__bar">
          <div className="nk-book__title">
            <strong id="nk-book-title">Reunião personalizada</strong>
            <span className="nk-label nk-muted">Noivas · Online</span>
          </div>
          <div className="nk-book__actions">
            <button type="button" className="nk-lb__btn" onClick={fechar} autoFocus>
              Fechar
              <svg viewBox="0 0 16 16" style={{ width: 14, height: 14 }} aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" /></svg>
            </button>
          </div>
        </div>

        <div className="nk-book__body">
          {CALENDLY_URL && <div className="nk-book__cal" ref={cal} />}

          <div className="nk-book__state" hidden={estado === "pronto"} aria-live="polite">
            {estado === "carregando" && (
              <>
                <span className="nk-label nk-muted">Agenda de {MARCA.nome}</span>
                <h3>Preparando os horários disponíveis.</h3>
                <div className="nk-loadbar" aria-hidden="true">
                  <i />
                </div>
              </>
            )}
            {estado === "falha" && CALENDLY_URL && (
              <>
                <span className="nk-label nk-muted">Agenda de {MARCA.nome}</span>
                <h3>Abre a agenda em uma nova página.</h3>
                <p className="nk-muted nk-measure">
                  Neste navegador, o calendário não pôde ser exibido aqui. Na página oficial de agendamento, escolhes o melhor horário da mesma forma.
                </p>
                <div>
                  <a className="nk-btn nk-btn--ink" href={urlCalendly(CALENDLY_URL)} target="_blank" rel="noopener noreferrer">
                    Abrir a agenda <Arrow />
                  </a>
                </div>
              </>
            )}
            {estado === "indisponivel" && (
              <>
                <span className="nk-label nk-muted">Agenda de {MARCA.nome}</span>
                <h3>{AGENDAMENTO.indisponivel.titulo}</h3>
                <p className="nk-muted nk-measure">{AGENDAMENTO.indisponivel.texto}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  {wa && (
                    <a className="nk-btn nk-btn--ink" href={wa} target="_blank" rel="noopener noreferrer" data-track-click="whatsapp_click" data-location="booking">
                      Conversar pelo WhatsApp <Arrow />
                    </a>
                  )}
                  {CONTATO.instagram && (
                    <a className="nk-link" href={CONTATO.instagram} target="_blank" rel="noopener noreferrer" data-track-click="instagram_click" data-location="booking">
                      <span className="nk-u">Instagram</span>
                    </a>
                  )}
                  <button type="button" className="nk-link" onClick={fechar}>
                    <span className="nk-u">Voltar ao site</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {CALENDLY_URL && (
          <div className="nk-book__foot">
            <span className="nk-caption nk-muted">{inApp ? "Se preferires, abre a agenda no navegador." : "Agendamento seguro via Calendly."}</span>
            <a className="nk-link" href={urlCalendly(CALENDLY_URL)} target="_blank" rel="noopener noreferrer">
              <span className="nk-u">Abrir em nova aba</span>
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** CTA contextual mobile: aparece após o hero; some no agendamento/rodapé e sob qualquer camada. */
export function MobileCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("topo");
    const fim = document.getElementById("agendamento");
    if (!hero || !fim) return;
    let passouHero = false;
    let noFim = false;
    const upd = () => setShow(passouHero && !noFim);
    const io1 = new IntersectionObserver(([e]) => {
      passouHero = !e.isIntersecting;
      upd();
    });
    // a partir do encerramento comercial (que já tem CTA grande) até o fim da página
    const io2 = new IntersectionObserver(([e]) => {
      noFim = e.isIntersecting || e.boundingClientRect.top < 0;
      upd();
    });
    io1.observe(hero);
    io2.observe(fim);
    return () => {
      io1.disconnect();
      io2.disconnect();
    };
  }, []);
  return (
    <div className="nk-sticky" data-show={show ? "true" : "false"} aria-hidden={!show} inert={!show}>
      <a href="#agendamento" data-booking="mobile_sticky">
        <span>{CTA_PRINCIPAL}</span>
        <Arrow />
      </a>
    </div>
  );
}
