import type { NextRequest } from "next/server";
import { z } from "zod";
import { expirada, falha, invalido, json } from "@/lib/reuniao-estrategica/http";
import { COOKIE_SESSAO, aprovar, ler, paraNavegador } from "@/lib/reuniao-estrategica/servidor";
import { itemAprovavel } from "@/lib/reuniao-estrategica/vista-cliente";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const corpo = z.object({ etapa: z.string(), item: z.string(), decisao: z.enum(["aprovado", "ajustes"]), comentario: z.string().trim().max(5000).default("") })
  .refine((d) => itemAprovavel(d.etapa, d.item))
  .refine((d) => d.decisao === "aprovado" || d.comentario !== "");

/** Decisão do cliente sobre um item. O banco só aceita em etapa liberada para aprovação. */
export async function POST(req: NextRequest) {
  const dados = corpo.safeParse(await req.json().catch(() => null));
  if (!dados.success) return invalido();
  const token = req.cookies.get(COOKIE_SESSAO)?.value;
  try {
    if (!(await aprovar(token, dados.data.etapa, dados.data.item, dados.data.decisao, dados.data.comentario))) return expirada();
    const l = await ler(token);
    return l ? json(paraNavegador(l)) : expirada();
  } catch (e) {
    return falha("aprovacoes", e);
  }
}
