/**
 * Camadas sobre a página (ampliação de fotos e agenda): trava a rolagem, compensa a barra de
 * rolagem e prende o foco. Portado de `components/site-nicolekaspary/overlay.ts`.
 */
let travas = 0;
let y = 0;

export function abrirCamada(nome: string) {
  document.querySelector<HTMLElement>(".sn")?.setAttribute("data-camada", nome);
  if (travas++ === 0) {
    y = window.scrollY;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const sb = window.innerWidth - html.clientWidth;
    if (sb > 0) html.style.paddingRight = `${sb}px`;
  }
}

export function fecharCamada() {
  if (travas > 0 && --travas === 0) {
    const html = document.documentElement;
    html.style.overflow = "";
    html.style.paddingRight = "";
    document.querySelector<HTMLElement>(".sn")?.removeAttribute("data-camada");
    if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
  }
}

export const reduzMovimento = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Aparelho modesto ou economia de dados: efeitos de profundidade ficam estáticos. */
export function modoLeve() {
  if (typeof window === "undefined") return true;
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  return reduzMovimento() || Boolean(n.connection?.saveData) || /(^|-)2g$/.test(n.connection?.effectiveType ?? "") || (n.deviceMemory !== undefined && n.deviceMemory < 2);
}

export function prenderFoco(container: HTMLElement, e: KeyboardEvent) {
  if (e.key !== "Tab") return;
  const f = Array.from(container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
  if (!f.length) return;
  const [primeiro, ultimo] = [f[0], f[f.length - 1]];
  if (e.shiftKey && document.activeElement === primeiro) {
    e.preventDefault();
    ultimo.focus();
  } else if (!e.shiftKey && document.activeElement === ultimo) {
    e.preventDefault();
    primeiro.focus();
  }
}
