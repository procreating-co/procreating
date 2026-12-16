/** Constantes de estilo compartilhadas pelos blocos da proposta. */
export const PX = "px-5 sm:px-8 lg:px-12";
export const WRAP = "mx-auto w-full max-w-[1240px]";
export const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-20 lg:py-32`;
export const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-20 lg:py-32`;
export const H2 = "font-display text-[clamp(2.4rem,6vw,5.25rem)] font-light leading-[0.98] tracking-tight";
export const ROTULO = "font-mono text-[11px] uppercase tracking-[0.22em]";
export const EASE = [0.22, 1, 0.36, 1] as const;
export const dois = (n: number) => String(n).padStart(2, "0");
