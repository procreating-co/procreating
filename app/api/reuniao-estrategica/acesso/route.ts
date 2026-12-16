import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { COOKIE_SESSAO, DURACAO_SESSAO_S, entrar, sair } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const corpo = z.object({ codigo: z.string().trim().min(1).max(72) });

const MENSAGEM = {
  codigo_invalido: [401, "Código não reconhecido. Confira e tente novamente."],
  bloqueado: [429, "Muitas tentativas seguidas. Aguarde 15 minutos e tente novamente."],
  indisponivel: [503, "O acesso a este projeto ainda não foi liberado."],
} as const;

/** Troca o código de acesso por uma sessão (cookie httpOnly: nunca legível pelo JavaScript). */
export async function POST(req: NextRequest) {
  const dados = corpo.safeParse(await req.json().catch(() => null));
  if (!dados.success) return NextResponse.json({ mensagem: "Informe o código de acesso." }, { status: 400 });
  try {
    const r = await entrar(dados.data.codigo);
    if (r.situacao !== "ok") {
      const [status, mensagem] = MENSAGEM[r.situacao];
      return NextResponse.json({ mensagem }, { status });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_SESSAO, r.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: DURACAO_SESSAO_S,
    });
    return res;
  } catch (e) {
    console.error("[reuniao-estrategica] entrar", e);
    return NextResponse.json({ mensagem: "Não foi possível conectar ao banco de dados. Tente novamente." }, { status: 503 });
  }
}

export async function DELETE(req: NextRequest) {
  const token = req.cookies.get(COOKIE_SESSAO)?.value;
  if (token) await sair(token).catch((e) => console.error("[reuniao-estrategica] sair", e));
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_SESSAO);
  return res;
}
