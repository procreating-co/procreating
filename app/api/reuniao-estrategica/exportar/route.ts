import type { NextRequest } from "next/server";
import { todayISO } from "@/lib/date";
import { emMarkdown, emTexto, montarDiagnostico } from "@/lib/reuniao-estrategica/exportar";
import { expirada, falha, invalido, semPermissao } from "@/lib/reuniao-estrategica/http";
import { emPDF } from "@/lib/reuniao-estrategica/pdf";
import { COOKIE_SESSAO, ler } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** `?formato=pdf|md|txt`: diagnóstico completo, só para a equipe, sempre com o conteúdo atual do banco. */
export async function GET(req: NextRequest) {
  const formato = req.nextUrl.searchParams.get("formato");
  if (formato !== "pdf" && formato !== "md" && formato !== "txt") return invalido();
  try {
    const l = await ler(req.cookies.get(COOKIE_SESSAO)?.value);
    if (!l) return expirada();
    if (l.perfil !== "equipe") return semPermissao();
    const hoje = todayISO();
    const d = montarDiagnostico(l.respostas, hoje);
    const [corpo, tipo] =
      formato === "pdf" ? [Buffer.from(await emPDF(d)), "application/pdf"]
      : formato === "md" ? [emMarkdown(d), "text/markdown; charset=utf-8"]
      : [emTexto(d), "text/plain; charset=utf-8"];
    return new Response(corpo, {
      headers: {
        "Content-Type": tipo,
        "Content-Disposition": `attachment; filename="diagnostico-getesp-marcelo-gomes-${hoje}.${formato}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return falha("exportar", e);
  }
}
