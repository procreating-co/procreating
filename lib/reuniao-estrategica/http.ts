import "server-only";
import { NextResponse } from "next/server";
import { SemPermissao } from "./servidor";

const SEM_CACHE = { "Cache-Control": "private, no-store" };
export const json = (corpo: unknown, status = 200) => NextResponse.json(corpo, { status, headers: SEM_CACHE });
export const expirada = () => json({ mensagem: "Sessão expirada." }, 401);
export const semPermissao = () => json({ mensagem: "Seu acesso não permite esta operação." }, 403);
export const invalido = (extra: object = {}) => json({ mensagem: "Dados inválidos.", ...extra }, 400);

export function falha(onde: string, e: unknown) {
  if (e instanceof SemPermissao) return semPermissao();
  console.error(`[portal-getesp] ${onde}`, e);
  return json({ mensagem: "Banco de dados indisponível." }, 503);
}
