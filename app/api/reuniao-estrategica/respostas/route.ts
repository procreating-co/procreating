import type { NextRequest } from "next/server";
import { z } from "zod";
import { TEXTO_MAX, secaoDaPergunta } from "@/components/reuniao-marcelogomes/portal";
import { expirada, falha, invalido, json } from "@/lib/reuniao-estrategica/http";
import { COOKIE_SESSAO, responder } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// O Postgres não guarda NUL nem meio emoji (par substituto solto): é a única limpeza feita no texto.
const limpar = (t: string) => t.replace(/\u0000/g, "").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "�");

const corpo = z.object({
  itens: z.array(z.object({
    id: z.string().refine((id) => secaoDaPergunta(id) !== undefined),
    texto: z.string().max(TEXTO_MAX),
    base: z.number().int().nonnegative(),
    origem: z.string().min(1).max(60),
    seq: z.number().int().nonnegative(),
  })).min(1).max(60),
});

/** Grava respostas do cliente. 200 só depois do commit; cada item volta como `ok` ou `conflito`. */
export async function POST(req: NextRequest) {
  const dados = corpo.safeParse(await req.json().catch(() => null));
  if (!dados.success) return invalido();
  try {
    const r = await responder(req.cookies.get(COOKIE_SESSAO)?.value, dados.data.itens.map((i) => ({ ...i, texto: limpar(i.texto), secao: secaoDaPergunta(i.id)!.id })));
    if (!r) return expirada();
    return json(r, r.situacao === "encerrado" ? 409 : 200);
  } catch (e) {
    return falha("respostas", e);
  }
}
