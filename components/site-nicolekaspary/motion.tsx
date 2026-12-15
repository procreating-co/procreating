"use client";

import { useEffect } from "react";
import { track, type NkEvent } from "./analytics";
import { irPara } from "./overlay";

/**
 * Orquestrador único de revelações: um IntersectionObserver para todos os `[data-reveal]`.
 * Sem JS (ou antes da hidratação) tudo fica visível; só o que está fora da tela é "armado"
 * (`nk-arm`) para revelar ao entrar — nada que já está visível pisca.
 * Também dispara eventos de visualização (`data-track-view`) uma única vez.
 */
export function NkMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".nk");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    // Sem medições síncronas: o primeiro callback do IntersectionObserver diz o que já está na
    // tela (fica como está) e o que está fora (é "armado" — recebe o estado oculto — e revela ao
    // entrar). A classe vai em cada elemento, nunca no root: nada de recálculo da página inteira.
    // Elementos com clip-path oculto têm área zero para o observer: observamos o pai.
    const alvos = new Map<Element, HTMLElement[]>();
    const vistos = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const grupo = alvos.get(e.target) ?? [];
          if (!vistos.has(e.target)) {
            vistos.add(e.target);
            if (e.isIntersecting) {
              io.unobserve(e.target);
              continue;
            }
            if (!reduce) grupo.forEach((el) => el.classList.add("nk-arm"));
            continue;
          }
          if (e.isIntersecting) {
            grupo.forEach((el) => el.classList.add("is-in"));
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px", threshold: 0 },
    );
    for (const el of els) {
      const alvo = el.dataset.reveal === "clip" && el.parentElement ? el.parentElement : el;
      alvos.set(alvo, [...(alvos.get(alvo) ?? []), el]);
    }
    alvos.forEach((_, alvo) => io.observe(alvo));

    const views = Array.from(root.querySelectorAll<HTMLElement>("[data-track-view]"));
    const vio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            track((e.target as HTMLElement).dataset.trackView as NkEvent, {}, { once: true });
            vio.unobserve(e.target);
          }
        }
      },
      { threshold: 0.25 },
    );
    views.forEach((v) => vio.observe(v));

    // Cliques em Instagram / WhatsApp (sem dados pessoais)
    const onClick = (ev: MouseEvent) => {
      const t = ev.target as HTMLElement | null;
      const a = t?.closest<HTMLElement>("[data-track-click]");
      if (a) track(a.dataset.trackClick as NkEvent, { location: a.dataset.location || "unknown" });
      // Âncoras internas (rodapé, hero...) passam pela rolagem precisa de `irPara`.
      const link = t?.closest<HTMLAnchorElement>('a[href^="#"]:not([data-booking])');
      if (link && !ev.defaultPrevented && ev.button === 0 && !ev.metaKey && !ev.ctrlKey) {
        const id = link.getAttribute("href")!.slice(1);
        if (id && document.getElementById(id)) {
          ev.preventDefault();
          irPara(id);
        }
      }
    };
    document.addEventListener("click", onClick);

    // Perguntas frequentes (<details> nativo): uma medição por abertura, sem dados pessoais.
    const onToggle = (ev: Event) => {
      const d = ev.target as HTMLDetailsElement;
      if (d.matches?.("details[data-faq]") && d.open) track("faq_open", { question: d.querySelector("summary")?.textContent?.slice(0, 60) ?? "" });
    };
    root.addEventListener("toggle", onToggle, true);

    return () => {
      root.removeEventListener("toggle", onToggle, true);
      io.disconnect();
      vio.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
