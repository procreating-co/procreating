import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Acesso do servidor às funções `reuniao_*` do Supabase (ver a migration
 * `20261216220000_reuniao_estrategica.sql`). Usa a chave anônima SEM os cookies do visitante: quem
 * autoriza é o token de sessão da reunião, conferido dentro do banco, nunca a sessão do painel.
 */
export const PROJETO_SLUG = "getesp-marcelo-gomes";
export const COOKIE_SESSAO = "pc_reuniao_getesp";
export const DURACAO_SESSAO_S = 60 * 60 * 24 * 60;

export type Registros = Record<string, unknown>;
export type Leitura = { estado: Registros; atualizado: Record<string, number> };
export type Entrada = { situacao: "ok"; token: string } | { situacao: "codigo_invalido" | "bloqueado" | "indisponivel" };

let cliente: SupabaseClient | null = null;

async function rpc<T>(funcao: string, args: Record<string, unknown>): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) throw new Error("Supabase não configurado neste ambiente.");
  cliente ??= createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (entrada, opcoes) => fetch(entrada, { ...opcoes, cache: "no-store" }) },
  });
  const { data, error } = await cliente.rpc(funcao, args).abortSignal(AbortSignal.timeout(10_000));
  if (error) throw new Error(`${funcao}: ${error.code ?? ""} ${error.message}`);
  return data as T;
}

export const entrar = (codigo: string) => rpc<Entrada>("reuniao_entrar", { p_slug: PROJETO_SLUG, p_codigo: codigo });

/** `null` = sessão ausente ou expirada. Falha de infraestrutura lança. */
export const ler = async (token: string | undefined): Promise<Leitura | null> =>
  token ? rpc<Leitura | null>("reuniao_ler", { p_slug: PROJETO_SLUG, p_token: token }) : null;

/** `false` = sessão ausente ou expirada. Falha de gravação lança. */
export const salvar = async (token: string | undefined, itens: Registros): Promise<boolean> =>
  token ? rpc<boolean>("reuniao_salvar", { p_slug: PROJETO_SLUG, p_token: token, p_itens: itens }) : false;

export const sair = (token: string) => rpc<null>("reuniao_sair", { p_token: token });
