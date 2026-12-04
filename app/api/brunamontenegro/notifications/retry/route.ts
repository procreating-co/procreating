import { NextResponse, type NextRequest } from "next/server";
import { brunaLeadsTable, type BrunaLeadRow } from "@/lib/brunamontenegro/db";
import { processLeadNotification, MAX_NOTIFICATION_ATTEMPTS } from "@/lib/brunamontenegro/notify";

/**
 * GET /api/brunamontenegro/notifications/retry — reprocessa notificações pendentes/falhas.
 * Pensado para o Vercel Cron (ver `vercel.json`), que envia `Authorization: Bearer $CRON_SECRET`.
 * Backoff simples: só reprocessa itens cuja última tentativa foi há mais de 10 min (ou nunca),
 * até o limite de tentativas. Não expõe dados pessoais na resposta.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKOFF_MIN = 10;
const BATCH = 20;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const table = brunaLeadsTable();
  const cutoff = new Date(Date.now() - BACKOFF_MIN * 60 * 1000).toISOString();

  let rows: BrunaLeadRow[] = [];
  try {
    const { data } = await table
      .select("*")
      .in("notification_status", ["pending", "failed"])
      .lt("notification_attempts", MAX_NOTIFICATION_ATTEMPTS)
      .or(`last_notification_attempt_at.is.null,last_notification_attempt_at.lt.${cutoff}`)
      .order("created_at", { ascending: true })
      .limit(BATCH);
    rows = (data ?? []) as unknown as BrunaLeadRow[];
  } catch (e) {
    console.error("[bruna-retry] falha ao buscar fila", { error: e instanceof Error ? e.message : "unknown" });
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  let sent = 0;
  for (const lead of rows) {
    const ok = await processLeadNotification(lead);
    if (ok) sent += 1;
  }

  return NextResponse.json({ ok: true, processed: rows.length, sent, failed: rows.length - sent });
}
