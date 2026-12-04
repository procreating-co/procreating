/**
 * Camada de analytics (scaffolding) — empurra eventos para `window.dataLayer` (GTM/GA4) SEM dados
 * pessoais. Nenhuma tag é instalada aqui (§29): só os eventos ficam prontos para quando o GTM/GA4
 * for conectado. `generate_lead` só deve ser disparado após o registro confirmado (página /obrigado).
 */
export type LpEvent =
  | "page_view"
  | "cta_click"
  | "form_start"
  | "form_submit"
  | "generate_lead"
  | "thank_you_view";

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export function track(event: LpEvent, params?: Record<string, string | number | boolean>): void {
  if (typeof window === "undefined") return;
  try {
    const w = window as DataLayerWindow;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...(params ?? {}) });
  } catch {
    /* analytics nunca deve quebrar a página */
  }
}
