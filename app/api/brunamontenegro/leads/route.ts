import { NextResponse, type NextRequest } from "next/server";
import { createHash } from "node:crypto";
import { leadSchema, PRIVACY_NOTICE_VERSION, LEAD_SOURCE } from "@/lib/brunamontenegro/schema";
import { normalizeBrPhone } from "@/lib/brunamontenegro/phone";
import { brunaLeadsTable, type BrunaLeadRow } from "@/lib/brunamontenegro/db";
import { processLeadNotification } from "@/lib/brunamontenegro/notify";

/**
 * POST /api/brunamontenegro/leads — registro de contato da LP da Bruna Montenegro.
 * Fluxo: honeypot → validação (servidor) → normalização do telefone → rate limit persistente →
 * idempotência (submission_id) → INSERT no Supabase (status pending) → tentativa de notificação
 * inline (falha não perde o contato; o cron de retry cuida das pendências) → resposta.
 * Nunca confirma sucesso sem o registro efetivo. Não retorna dados internos do banco.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_WINDOW_MIN = 10;
const RATE_MAX = 6;

function clientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  const salt = process.env.BRUNA_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "bruna-rate-salt";
  return createHash("sha256").update(`${ip}:${salt}`).digest("hex").slice(0, 64);
}

function parseLocation(loc: string): { city: string | null; state: string | null } {
  const parts = loc
    .split(/[,/|-]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const state = parts[parts.length - 1]!.slice(0, 60);
    const city = parts.slice(0, -1).join(", ").slice(0, 120);
    return { city: city || null, state: state || null };
  }
  const only = loc.trim().slice(0, 120);
  return { city: only || null, state: null };
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Requisição inválida." }, { status: 400 });
  }

  // Honeypot — se preenchido, aceita silenciosamente (parece sucesso) sem registrar.
  const honeypot = (body as { company?: unknown })?.company;
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, message: "Confira os campos destacados.", errors }, { status: 400 });
  }
  const data = parsed.data;

  const phone = normalizeBrPhone(data.whatsapp);
  if (!phone.ok) {
    return NextResponse.json(
      { ok: false, message: "Confira os campos destacados.", errors: { whatsapp: phone.error } },
      { status: 400 },
    );
  }

  const { city, state } = parseLocation(data.location);
  const ipHash = hashIp(clientIp(req));
  const table = brunaLeadsTable();

  // Rate limit persistente (por origem, janela recente). Se a checagem falhar, não bloqueia.
  try {
    const since = new Date(Date.now() - RATE_WINDOW_MIN * 60 * 1000).toISOString();
    const { count } = await table
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= RATE_MAX) {
      return NextResponse.json(
        { ok: false, message: "Muitas tentativas em pouco tempo. Tente novamente em alguns minutos." },
        { status: 429 },
      );
    }
  } catch {
    /* não bloqueia o lead por falha na checagem de rate limit */
  }

  // Idempotência: submission_id já registrado → sucesso sem duplicar.
  try {
    const { data: existing } = await table.select("id").eq("submission_id", data.submission_id).maybeSingle();
    if (existing) return NextResponse.json({ ok: true });
  } catch {
    /* segue para o insert (unique constraint protege contra corrida) */
  }

  const insertRow = {
    full_name: data.full_name,
    whatsapp: phone.e164,
    city,
    state,
    employment_status: data.employment_status,
    subject: data.subject,
    privacy_acknowledged_at: new Date().toISOString(),
    privacy_notice_version: PRIVACY_NOTICE_VERSION,
    status: "new",
    source: LEAD_SOURCE,
    utm_source: data.utm?.source ?? null,
    utm_medium: data.utm?.medium ?? null,
    utm_campaign: data.utm?.campaign ?? null,
    utm_content: data.utm?.content ?? null,
    utm_term: data.utm?.term ?? null,
    submission_id: data.submission_id,
    ip_hash: ipHash,
    notification_status: "pending",
  };

  const { data: inserted, error } = await table.insert(insertRow).select("*").single();
  if (error) {
    const code = (error as { code?: string }).code;
    if (code === "23505") return NextResponse.json({ ok: true }); // duplo clique concorrente
    console.error("[bruna-leads] insert falhou", { code });
    return NextResponse.json(
      { ok: false, message: "Não foi possível registrar seu contato agora. Tente novamente em instantes." },
      { status: 500 },
    );
  }

  // Contato REGISTRADO. Notifica inline; a falha não derruba o contato (cron faz retry).
  const lead = inserted as unknown as BrunaLeadRow;
  await processLeadNotification(lead);

  return NextResponse.json({ ok: true });
}
