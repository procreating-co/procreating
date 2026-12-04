"use client";

import { useEffect } from "react";
import { track } from "./track";

/**
 * Ponte de analytics: delega o clique nos CTAs marcados com `data-cta` para `cta_click` (sem dados
 * pessoais). Evita transformar cada CTA server-rendered num componente client.
 */
export function LpAnalytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cta]");
      if (el) track("cta_click", { location: el.dataset.cta || "unknown" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
