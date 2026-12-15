/**
 * Coordenação entre camadas (menu, galeria, agendamento): marca `data-overlay` no root `.nk` e
 * trava a rolagem do documento. CTA contextual e cabeçalho se recolhem via CSS quando há overlay.
 */
let travas = 0;
let scrollY = 0;

export function abrirCamada(nome: string) {
  const root = document.querySelector<HTMLElement>(".nk");
  root?.setAttribute("data-overlay", nome);
  if (travas++ === 0) {
    scrollY = window.scrollY;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    // compensa a barra de rolagem no desktop para não "pular" o layout
    const sb = window.innerWidth - html.clientWidth;
    if (sb > 0) html.style.paddingRight = `${sb}px`;
  }
}

export function fecharCamada() {
  if (travas > 0 && --travas === 0) {
    const html = document.documentElement;
    html.style.overflow = "";
    html.style.paddingRight = "";
    document.querySelector<HTMLElement>(".nk")?.removeAttribute("data-overlay");
    if (Math.abs(window.scrollY - scrollY) > 2) window.scrollTo(0, scrollY);
  }
}

export function reduzMovimento() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Rola até uma seção respeitando movimento reduzido. */
export function irPara(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // Seções com content-visibility têm altura estimada até serem pintadas: renderiza todas antes
  // de calcular o destino, para a rolagem parar exatamente no início da seção.
  document.querySelector(".nk")?.classList.add("nk-cv-off");
  void el.getBoundingClientRect();
  el.scrollIntoView({ behavior: reduzMovimento() ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
  // foco programático para leitores de tela / teclado
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Mantém o foco do teclado dentro de `container` (Tab / Shift+Tab). */
export function prenderFoco(container: HTMLElement, e: KeyboardEvent) {
  if (e.key !== "Tab") return;
  const f = Array.from(
    container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'),
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  if (!f.length) return;
  const first = f[0];
  const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
