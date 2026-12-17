import type { NextRequest } from "next/server";
import { z } from "zod";
import { ACESSO_ETAPA, ETAPAS_PORTAL, STATUS_ETAPA } from "@/components/reuniao-marcelogomes/portal";
import { expirada, falha, invalido, json } from "@/lib/reuniao-estrategica/http";
import { COOKIE_SESSAO, definirEtapa, ler, paraNavegador } from "@/lib/reuniao-estrategica/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const corpo = z.object({
  etapa: z.string().refine((v) => ETAPAS_PORTAL.some((e) => e.id === v)),
  status: z.string().refine((v) => Object.hasOwn(STATUS_ETAPA, v)).optional(),
  acesso: z.string().refine((v) => Object.hasOwn(ACESSO_ETAPA, v)).optional(),
}).refine((d) => d.status || d.acesso);

/** Status e liberação de uma etapa: só equipe (conferido no banco). Devolve a leitura atualizada. */
export async function POST(req: NextRequest) {
  const dados = corpo.safeParse(await req.json().catch(() => null));
  if (!dados.success) return invalido();
  const token = req.cookies.get(COOKIE_SESSAO)?.value;
  try {
    if (!(await definirEtapa(token, dados.data.etapa, dados.data.status ?? null, dados.data.acesso ?? null))) return expirada();
    const l = await ler(token);
    return l ? json(paraNavegador(l)) : expirada();
  } catch (e) {
    return falha("etapas", e);
  }
}
