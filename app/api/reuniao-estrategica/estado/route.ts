import type { NextRequest } from "next/server";
import { validarLote } from "@/components/reuniao-marcelogomes/estado";
import { expirada, falha, invalido, json } from "@/lib/reuniao-estrategica/http";
import { COOKIE_SESSAO, ler, paraNavegador, salvar } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Cliente recebe só as próprias respostas e o conteúdo das etapas liberadas; equipe recebe tudo. */
export async function GET(req: NextRequest) {
  try {
    const dados = await ler(req.cookies.get(COOKIE_SESSAO)?.value);
    return dados ? json(paraNavegador(dados)) : expirada();
  } catch (e) {
    return falha("estado", e);
  }
}

/** Registros operacionais `{ itens: { chave: valor | null } }`, só da equipe. Só responde 200 depois do commit. */
export async function POST(req: NextRequest) {
  const corpo = await req.json().catch(() => null);
  const lote = validarLote(corpo?.itens);
  if (!lote.ok) return invalido({ chaves: lote.invalidas });
  try {
    return (await salvar(req.cookies.get(COOKIE_SESSAO)?.value, lote.itens)) ? json({ ok: true }) : expirada();
  } catch (e) {
    return falha("estado", e);
  }
}
