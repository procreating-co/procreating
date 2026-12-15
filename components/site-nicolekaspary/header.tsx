"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONTATO, CTA_PRINCIPAL, MARCA, NAV } from "./content";
import { abrirCamada, fecharCamada, irPara, prenderFoco } from "./overlay";
import { Arrow } from "./plate";

/**
 * Cabeçalho adaptativo (some ao rolar para baixo, volta ao subir) em mix-blend-difference — lê
 * sobre o preto e sobre o branco sem trocar de cor. Menu fullscreen monocromático com foco
 * preso, Escape, restauração de foco e rolagem travada.
 */
export function Header() {
  const [aberto, setAberto] = useState(false);
  const [oculto, setOculto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 6) return;
        setOculto(y > last && y > 140);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fechar = useCallback((restaurar = true) => {
    setAberto(false);
    fecharCamada();
    if (restaurar) btnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!aberto) return;
    abrirCamada("menu");
    const menu = menuRef.current;
    const t = window.setTimeout(() => menu?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
      else if (menu) prenderFoco(menu, e);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [aberto, fechar]);

  const navegar = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (aberto) {
      fechar(false);
      // aguarda a trava de rolagem sair antes de rolar
      requestAnimationFrame(() => requestAnimationFrame(() => irPara(id)));
    } else irPara(id);
  };

  const wa = CONTATO.whatsapp ? `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}` : null;

  return (
    <>
      <header className="nk-header" data-hidden={oculto && !aberto ? "true" : "false"}>
        <div className="nk-header__bar nk-wrap">
          <a className="nk-brand" href="#topo" onClick={(e) => navegar(e, "topo")}>
            <span className="nk-brand__name">{MARCA.nome}</span>
            <span className="nk-brand__desc">{MARCA.descritor}</span>
          </a>
          <nav className="nk-header__nav" aria-label="Seções">
            {NAV.slice(0, 5).map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => navegar(e, n.id)}>
                <span>{n.rotulo}</span>
              </a>
            ))}
          </nav>
          <div className="nk-header__right">
            <a className="nk-header__cta" href="#agendamento" data-booking="header">
              {CTA_PRINCIPAL}
            </a>
            <button
              ref={btnRef}
              type="button"
              className="nk-menu-btn"
              aria-expanded={aberto}
              aria-controls="nk-menu"
              onClick={() => setAberto(true)}
            >
              Menu <span className="nk-menu-btn__icon" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="nk-menu"
        ref={menuRef}
        className="nk-menu"
        data-open={aberto ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!aberto}
        inert={!aberto}
      >
        <div className="nk-menu__top nk-wrap">
          <span className="nk-brand" aria-hidden="true">
            <span className="nk-brand__name">{MARCA.nome}</span>
            <span className="nk-brand__desc">{MARCA.descritor}</span>
          </span>
          <button type="button" className="nk-menu-btn" onClick={() => fechar()} data-autofocus>
            Fechar <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
        </div>
        <nav className="nk-wrap" aria-label="Menu principal" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <ul className="nk-menu__list">
            {NAV.map((n, i) => (
              <li key={n.id}>
                <a className="nk-menu__link" href={`#${n.id}`} style={{ ["--i" as string]: i }} onClick={(e) => navegar(e, n.id)}>
                  <small className="nk-num">0{i + 1}</small>
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
          <div className="nk-menu__foot">
            <a
              className="nk-btn nk-btn--block"
              href="#agendamento"
              data-booking="menu"
              onClick={() => fechar(false)}
            >
              {CTA_PRINCIPAL} <Arrow />
            </a>
            {(CONTATO.instagram || wa || CONTATO.email) && (
              <div className="nk-menu__contacts">
                {CONTATO.instagram && (
                  <a className="nk-link" href={CONTATO.instagram} target="_blank" rel="noopener noreferrer" data-track-click="instagram_click" data-location="menu">
                    <span className="nk-u">Instagram</span>
                  </a>
                )}
                {wa && (
                  <a className="nk-link" href={wa} target="_blank" rel="noopener noreferrer" data-track-click="whatsapp_click" data-location="menu">
                    <span className="nk-u">WhatsApp</span>
                  </a>
                )}
                {CONTATO.email && (
                  <a className="nk-link" href={`mailto:${CONTATO.email}`}>
                    <span className="nk-u">E-mail</span>
                  </a>
                )}
              </div>
            )}
            <p className="nk-label nk-muted">{MARCA.assinatura}</p>
          </div>
        </nav>
      </div>
    </>
  );
}
