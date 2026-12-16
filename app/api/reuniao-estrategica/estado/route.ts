import { NextResponse, type NextRequest } from "next/server";
import { validarLote } from "@/components/reuniao-marcelogomes/estado";
import { COOKIE_SESSAO, ler, salvar } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SEM_CACHE = { "Cache-Control": "no-store" };
const expirada = () => NextResponse.json({ mensagem: "Sessão expirada." }, { status: 401, headers: SEM_CACHE });
const falha = (e: unknown) => {
  console.error("[reuniao-estrategica] estado", e);
  return NextResponse.json({ mensagem: "Banco de dados indisponível." }, { status: 503, headers: SEM_CACHE });
};

export async function GET(req: NextRequest) {
  try {
    const dados = await ler(req.cookies.get(COOKIE_SESSAO)?.value);
    return dados ? NextResponse.json(dados, { headers: SEM_CACHE }) : expirada();
  } catch (e) {
    return falha(e);
  }
}

/** Grava um lote `{ itens: { chave: valor | null } }`. Só responde 200 depois do commit no banco. */
export async function POST(req: NextRequest) {
  const corpo = await req.json().catch(() => null);
  const lote = validarLote(corpo?.itens);
  if (!lote.ok) return NextResponse.json({ mensagem: "Dados inválidos.", chaves: lote.invalidas }, { status: 400, headers: SEM_CACHE });
  try {
    const ok = await salvar(req.cookies.get(COOKIE_SESSAO)?.value, lote.itens);
    return ok ? NextResponse.json({ ok: true }, { headers: SEM_CACHE }) : expirada();
  } catch (e) {
    return falha(e);
  }
}
