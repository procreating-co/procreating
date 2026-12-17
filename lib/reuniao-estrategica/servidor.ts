import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Leitura, Registros } from "@/components/reuniao-marcelogomes/estado";
import type { LeituraCliente, Perfil } from "@/components/reuniao-marcelogomes/portal";
import { leituraDoCliente } from "./vista-cliente";

/**
 * Acesso do servidor às funções do portal no Supabase (migrations `20261216220000_reuniao_estrategica.sql`
 * e `20261217010000_portal_projeto.sql`). Usa a chave anônima SEM os cookies do visitante: quem autoriza é
 * o token de sessão do portal, conferido dentro do banco junto com o perfil (cliente ou equipe), nunca a
 * sessão do painel interno.
 */
export const PROJETO_SLUG = "getesp-marcelo-gomes";
export const COOKIE_SESSAO = "pc_reuniao_getesp";
export const DURACAO_SESSAO_S = 60 * 60 * 24 * 60;

export type Entrada = { situacao: "ok"; token: string; perfil: Perfil } | { situacao: "codigo_invalido" | "bloqueado" | "indisponivel" };

/** O perfil da sessão não permite a operação. */
export class SemPermissao extends Error {}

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
  if (error?.code === "42501") throw new SemPermissao(error.message);
  if (error) throw new Error(`${funcao}: ${error.code ?? ""} ${error.message}`);
  return data as T;
}

export const entrar = (codigo: string) => rpc<Entrada>("reuniao_entrar", { p_slug: PROJETO_SLUG, p_codigo: codigo });

/** Leitura completa, só para uso no servidor. `null` = sessão ausente ou expirada. Falha de infraestrutura lança. */
export const ler = async (token: string | undefined): Promise<Leitura | null> =>
  token ? rpc<Leitura | null>("reuniao_ler", { p_slug: PROJETO_SLUG, p_token: token }) : null;

/** O que pode ir para o navegador, conforme o perfil. */
export const paraNavegador = (l: Leitura): Leitura | LeituraCliente => (l.perfil === "equipe" ? l : leituraDoCliente(l));

export type ItemResposta = { id: string; secao: string; texto: string; base: number; origem: string; seq: number };
export const responder = async (token: string | undefined, itens: ItemResposta[]) =>
  token ? rpc<{ situacao: "ok"; itens: Record<string, unknown> } | { situacao: "encerrado" } | null>("portal_responder", { p_slug: PROJETO_SLUG, p_token: token, p_itens: itens }) : null;

export const definirEtapa = async (token: string | undefined, etapa: string, status: string | null, acesso: string | null): Promise<boolean> =>
  token ? rpc<boolean>("portal_definir_etapa", { p_slug: PROJETO_SLUG, p_token: token, p_etapa: etapa, p_status: status, p_acesso: acesso }) : false;

export const aprovar = async (token: string | undefined, etapa: string, item: string, decisao: string, comentario: string): Promise<boolean> =>
  token ? rpc<boolean>("portal_aprovar", { p_slug: PROJETO_SLUG, p_token: token, p_etapa: etapa, p_item: item, p_decisao: decisao, p_comentario: comentario }) : false;

/** `false` = sessão ausente ou expirada. Falha de gravação lança. */
export const salvar = async (token: string | undefined, itens: Registros): Promise<boolean> =>
  token ? rpc<boolean>("reuniao_salvar", { p_slug: PROJETO_SLUG, p_token: token, p_itens: itens }) : false;

export const sair = (token: string) => rpc<null>("reuniao_sair", { p_token: token });
