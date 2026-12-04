import type { BrunaLeadRow } from "./db";
import { e164ToWaDigits } from "./phone";

/**
 * E-mail de notificação para a Bruna (Resend). Coleta mínima no corpo: nome, WhatsApp, cidade/
 * estado, data (Brasília), origem genérica e status. NÃO inclui situação profissional, assunto
 * jurídico ou dados sensíveis (§16). Todo conteúdo do usuário é escapado (anti-injeção de HTML).
 */
function esc(s: string | null | undefined): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

function firstName(full: string): string {
  return (full || "").trim().split(/\s+/)[0] || "";
}

function brasiliaDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildNotificationEmail(lead: BrunaLeadRow): { subject: string; html: string; text: string } {
  const subject = "Novo contato recebido | Bruna Montenegro";
  const nome = lead.full_name;
  const whats = lead.whatsapp;
  const local = [lead.city, lead.state].filter(Boolean).join(", ") || "Não informado";
  const data = brasiliaDate(lead.created_at);
  const origem = lead.utm_source ? `${lead.utm_source}` : "Formulário da landing page";

  const waDigits = e164ToWaDigits(lead.whatsapp);
  const waMsg = `Olá, ${firstName(nome)}. Aqui é a Bruna Montenegro. Recebi seu contato pelo formulário do site.`;
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}`;

  const text = [
    "Olá, Bruna.",
    "",
    "Uma pessoa preencheu o formulário da sua landing page.",
    "",
    `Nome: ${nome}`,
    `WhatsApp: ${whats}`,
    `Cidade e estado: ${local}`,
    `Data do contato: ${data} (horário de Brasília)`,
    `Origem: ${origem}`,
    "Status: Aguardando atendimento.",
    "",
    `Iniciar conversa no WhatsApp: ${waUrl}`,
    "",
    "Notificação automática da landing page Bruna Montenegro.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f2efe6;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#2b2925;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2efe6;padding:28px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e7e1d4;border-radius:14px;overflow:hidden;">
        <tr><td style="padding:24px 28px 8px;">
          <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a07f57;">Bruna Montenegro · Advocacia Trabalhista</p>
          <h1 style="margin:10px 0 0;font-size:20px;font-weight:600;color:#10100f;">Novo contato recebido</h1>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.55;color:#4a463f;">Olá, Bruna. Uma pessoa preencheu o formulário da sua landing page.</p>
        </td></tr>
        <tr><td style="padding:8px 28px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#2b2925;">
            ${[
              ["Nome", esc(nome)],
              ["WhatsApp", esc(whats)],
              ["Cidade e estado", esc(local)],
              ["Data do contato", `${esc(data)} (Brasília)`],
              ["Origem", esc(origem)],
              ["Status", "Aguardando atendimento"],
            ]
              .map(
                ([k, v]) =>
                  `<tr><td style="padding:9px 0;border-bottom:1px solid #f0ece2;color:#8a8577;width:140px;vertical-align:top;">${k}</td><td style="padding:9px 0;border-bottom:1px solid #f0ece2;font-weight:500;">${v}</td></tr>`,
              )
              .join("")}
          </table>
        </td></tr>
        <tr><td style="padding:22px 28px 26px;">
          <a href="${waUrl}" style="display:inline-block;background:#c6a781;color:#1a140b;text-decoration:none;font-weight:600;font-size:15px;padding:13px 22px;border-radius:8px;">Iniciar conversa no WhatsApp</a>
        </td></tr>
        <tr><td style="padding:14px 28px 22px;border-top:1px solid #f0ece2;">
          <p style="margin:0;font-size:12px;color:#a7a294;">Notificação automática da landing page Bruna Montenegro.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { subject, html, text };
}
