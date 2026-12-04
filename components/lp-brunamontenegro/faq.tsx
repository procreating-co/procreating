"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** Accordion acessível das perguntas frequentes (navegação por teclado, abertura suave). */
export function Faq({ items, tone = "light" }: { items: { q: string; a: string }[]; tone?: "light" | "dark" }) {
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();
  const dark = tone === "dark";

  return (
    <div className={dark ? "divide-y divide-white/10 border-y border-white/10" : "divide-y divide-[#10100F]/10 border-y border-[#10100F]/10"}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <h3 className="m-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`${uid}-panel-${i}`}
                id={`${uid}-btn-${i}`}
                className={`flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781] sm:text-[18px] ${dark ? "text-[#F2EFE6]" : "text-[#10100F]"}`}
              >
                {item.q}
                <ChevronDown
                  className={`size-5 shrink-0 text-[#C6A781] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={`${uid}-panel-${i}`}
              role="region"
              aria-labelledby={`${uid}-btn-${i}`}
              hidden={!isOpen}
              className="grid"
            >
              <p className={`pb-5 pr-8 text-[15px] leading-relaxed ${dark ? "text-[#F2EFE6]/70" : "text-[#2B2925]/80"}`}>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
