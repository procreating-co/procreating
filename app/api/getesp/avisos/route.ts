import { NextResponse, type NextRequest } from "next/server";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient, serviceRoleConfigured } from "@/lib/supabase/service";
import { ehUuid, validarPedido } from "@/lib/getesp/avisos";

/**
 * /api/getesp/avisos — pedidos de aviso de nova turma do site da GETESP.
 *  POST   grava o pedido (honeypot → validação → rate limit → idempotência → INSERT) e devolve o token
 *         de cancelamento. Só responde `ok` com o registro efetivo no banco.
 *  DELETE apaga o pedido pelo token (cancelamento pelo próprio interessado).
 * Sem a chave de serviço configurada, responde 503: a interface diz que o pedido NÃO foi registrado.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TABELA = "getesp_avisos";
const JANELA_MIN = 10;
const MAX_POR_JANELA = 8;

const tabela = () => (createServiceClient() as unknown as SupabaseClient).from(TABELA);

function ipHash(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "desconhecido";
  const sal = process.env.GETESP_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "getesp";
  return createHash("sha256").update(`${ip}:${sal}`).digest("hex").slice(0, 64);
}

const indisponivel = () =>
  NextResponse.json({ ok: false, message: "O registro de avisos está indisponível agora. Seu pedido não foi registrado." }, { status: 503 });

export async function POST(req: NextRequest) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Requisição inválida." }, { status: 400 });
  }
  // Robô preencheu a armadilha: nada é gravado, e nada é confirmado (sem token, a tela não diz "registrado").
  const isca = (corpo as { empresa?: unknown })?.empresa;
  if (typeof isca === "string" && isca.trim()) return NextResponse.json({ ok: false, message: "Não foi possível registrar o pedido." }, { status: 400 });

  const v = validarPedido(corpo);
  if (!v.ok) return NextResponse.json({ ok: false, message: "Confira os campos destacados.", errors: v.erros }, { status: 400 });
  if (!serviceRoleConfigured()) return indisponivel();

  const p = v.pedido;
  const hash = ipHash(req);
  const t = tabela();

  try {
    const desde = new Date(Date.now() - JANELA_MIN * 60_000).toISOString();
    const { count } = await t.select("id", { count: "exact", head: true }).eq("ip_hash", hash).gte("created_at", desde);
    if ((count ?? 0) >= MAX_POR_JANELA)
      return NextResponse.json({ ok: false, message: "Muitos pedidos em pouco tempo. Tente de novo em alguns minutos." }, { status: 429 });
  } catch {
    /* falha na checagem não bloqueia o pedido */
  }

  // Duplo clique ou nova tentativa do mesmo envio: devolve o mesmo token, sem duplicar.
  const { data: existente } = await tabela().select("cancel_token").eq("submission_id", p.submission_id).maybeSingle();
  if (existente?.cancel_token) return NextResponse.json({ ok: true, token: existente.cancel_token });

  const { data, error } = await tabela()
    .insert({
      curso_id: p.curso,
      cidade: p.cidade,
      whatsapp: p.whatsapp,
      nome: p.nome,
      privacy_acknowledged_at: new Date().toISOString(),
      privacy_notice_version: p.versao,
      submission_id: p.submission_id,
      ip_hash: hash,
    })
    .select("cancel_token")
    .single();
  if (error || !data?.cancel_token) {
    console.error("[getesp-avisos] insert falhou", { code: (error as { code?: string } | null)?.code });
    return NextResponse.json({ ok: false, message: "Não foi possível registrar o pedido agora. Tente de novo em instantes." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, token: data.cancel_token });
}

export async function DELETE(req: NextRequest) {
  let token: unknown;
  try {
    token = ((await req.json()) as { token?: unknown })?.token;
  } catch {
    return NextResponse.json({ ok: false, message: "Requisição inválida." }, { status: 400 });
  }
  if (!ehUuid(token)) return NextResponse.json({ ok: false, message: "Link de cancelamento inválido." }, { status: 400 });
  if (!serviceRoleConfigured()) return indisponivel();
  const { data, error } = await tabela().delete().eq("cancel_token", token).select("id");
  if (error) return NextResponse.json({ ok: false, message: "Não foi possível cancelar agora. Tente de novo em instantes." }, { status: 500 });
  // Já cancelado ou inexistente: o resultado para a pessoa é o mesmo (nenhum pedido ativo).
  return NextResponse.json({ ok: true, removidos: data?.length ?? 0 });
}
