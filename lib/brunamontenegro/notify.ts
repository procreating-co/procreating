import "server-only";
import { Resend } from "resend";
import { brunaLeadsTable, type BrunaLeadRow } from "./db";
import { buildNotificationEmail } from "./email";

/**
 * Notificação por e-mail (Resend) com durabilidade:
 * - `sendLeadNotification`: envio puro (sem tocar no banco).
 * - `processLeadNotification`: marca `processing` + incrementa tentativa, envia e grava o
 *   resultado (`sent`/`failed`, provider id, timestamps). Usada no POST (inline) e no cron (retry).
 * A falha de e-mail nunca derruba o contato já registrado.
 */
export const MAX_NOTIFICATION_ATTEMPTS = 6;

export function notificationConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY && process.env.BRUNA_NOTIFICATION_EMAIL && process.env.BRUNA_EMAIL_FROM,
  );
}

export async function sendLeadNotification(
  lead: BrunaLeadRow,
): Promise<{ ok: true; providerId: string | null } | { ok: false; error: string }> {
  if (!notificationConfigured()) return { ok: false, error: "not_configured" };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { subject, html, text } = buildNotificationEmail(lead);
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.BRUNA_EMAIL_FROM as string,
      to: process.env.BRUNA_NOTIFICATION_EMAIL as string,
      subject,
      html,
      text,
    });
    if (error) return { ok: false, error: error.message || "send_failed" };
    return { ok: true, providerId: data?.id ?? null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "send_failed" };
  }
}

/** Processa uma notificação de um lead, atualizando o banco. Retorna true se enviada. */
export async function processLeadNotification(lead: BrunaLeadRow): Promise<boolean> {
  const table = brunaLeadsTable();
  const nowIso = new Date().toISOString();
  try {
    await table
      .update({
        notification_status: "processing",
        notification_attempts: (lead.notification_attempts ?? 0) + 1,
        last_notification_attempt_at: nowIso,
      })
      .eq("id", lead.id);

    const res = await sendLeadNotification(lead);
    if (res.ok) {
      await table
        .update({
          notification_status: "sent",
          notification_sent_at: new Date().toISOString(),
          notification_provider_id: res.providerId,
        })
        .eq("id", lead.id);
      return true;
    }
    await table.update({ notification_status: "failed" }).eq("id", lead.id);
    // Log sem dados pessoais.
    console.error("[bruna-notify] falha no envio", { id: lead.id, error: res.error });
    return false;
  } catch (e) {
    try {
      await table.update({ notification_status: "failed" }).eq("id", lead.id);
    } catch {
      /* noop */
    }
    console.error("[bruna-notify] erro ao processar notificação", { id: lead.id, error: e instanceof Error ? e.message : "unknown" });
    return false;
  }
}
