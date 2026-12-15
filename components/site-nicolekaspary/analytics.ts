/**
 * Camada de analytics do site da Nicole — pronta para GA4/GTM e Meta Pixel, sem nenhuma tag
 * instalada aqui. Eventos vão para `window.dataLayer`; se `gtag`/`fbq` existirem na página, também
 * são encaminhados. NUNCA enviar dados pessoais (nome, e-mail, telefone, data do casamento).
 */
export type NkEvent =
  | "portfolio_view"
  | "portfolio_image_open"
  | "services_view"
  | "service_select"
  | "planning_step"
  | "faq_open"
  | "booking_cta_click"
  | "calendly_open"
  | "calendly_date_selected"
  | "appointment_scheduled"
  | "whatsapp_click"
  | "instagram_click";

/** Origem do CTA (hero, header, services, footer, mobile_sticky, menu, appointment...). */
type Params = Record<string, string | number | boolean>;

type W = Window & {
  dataLayer?: Record<string, unknown>[];
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

const enviadosUmaVez = new Set<string>();

export function track(event: NkEvent, params: Params = {}, opts: { once?: boolean } = {}): void {
  if (typeof window === "undefined") return;
  if (opts.once) {
    if (enviadosUmaVez.has(event)) return;
    enviadosUmaVez.add(event);
  }
  try {
    const w = window as W;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, site: "nicolekaspary", ...params });
    w.gtag?.("event", event, params);
    if (w.fbq) {
      if (event === "appointment_scheduled") w.fbq("track", "Schedule");
      else w.fbq("trackCustom", event, params);
    }
  } catch {
    /* analytics nunca quebra a página */
  }
}
