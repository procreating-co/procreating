"use client";

import { useEffect, useState } from "react";
import { track } from "./track";

/**
 * CTA inferior fixo (só mobile), discreto. Oculta-se quando a seção do formulário (#contato) está
 * visível, respeita a safe-area e não aparece na página de confirmação (não é renderizado lá).
 */
export function MobileCta() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const form = document.getElementById("contato");
    if (!form) return;
    const obs = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting),
      { rootMargin: "0px 0px -20% 0px", threshold: 0.01 },
    );
    obs.observe(form);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#10100F]/10 bg-[#F2EFE6]/95 px-4 py-3 backdrop-blur transition-[transform,opacity] duration-300 sm:hidden ${
        hidden ? "pointer-events-none translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <a
        href="#contato"
        data-cta="mobile-fixed"
        onClick={() => track("cta_click", { location: "mobile_fixed" })}
        className="flex min-h-[48px] items-center justify-center rounded-lg bg-[#C6A781] px-6 text-[15px] font-semibold text-[#10100F]"
      >
        Entrar em contato
      </a>
    </div>
  );
}
