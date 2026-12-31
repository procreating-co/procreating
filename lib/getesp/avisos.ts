/**
 * Validação dos pedidos de aviso de turma da GETESP (lógica pura, testável).
 * Curso e cidade só valem se existirem no cadastro do site: ninguém grava combinação inventada.
 */
import { AVISO_PRIVACIDADE_VERSAO, CIDADES, CURSOS_PUBLICADOS } from "../../components/site-getesp/dados";

/** Celular ou fixo brasileiro → E.164 (+55DDXXXXXXXX[X]). Aceita com ou sem +55, espaços e símbolos. */
export function normalizarTelefone(bruto: unknown): { ok: true; e164: string } | { ok: false; erro: string } {
  if (typeof bruto !== "string" || !bruto.trim()) return { ok: false, erro: "Informe seu WhatsApp com DDD." };
  let d = bruto.replace(/\D/g, "");
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length !== 10 && d.length !== 11) return { ok: false, erro: "Confira o número: DDD e telefone, como (51) 99999-9999." };
  if (Number(d.slice(0, 2)) < 11) return { ok: false, erro: "Confira o DDD." };
  if (d.length === 11 && d[2] !== "9") return { ok: false, erro: "Confira o número de celular." };
  return { ok: true, e164: `+55${d}` };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const ehUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

export type PedidoValido = { curso: string; cidade: string; whatsapp: string; nome: string | null; submission_id: string; versao: string };

export function validarPedido(corpo: unknown): { ok: true; pedido: PedidoValido } | { ok: false; erros: Record<string, string> } {
  const c = (corpo ?? {}) as Record<string, unknown>;
  const erros: Record<string, string> = {};
  const curso = CURSOS_PUBLICADOS.find((x) => x.id === c.curso);
  const cidade = CIDADES.find((x) => x.nome === c.cidade);
  if (!curso) erros.curso = "Curso inválido.";
  if (!cidade) erros.cidade = "Escolha uma cidade.";
  const tel = normalizarTelefone(c.whatsapp);
  if (!tel.ok) erros.whatsapp = tel.erro;
  if (c.ciencia !== true) erros.ciencia = "Marque a concordância para registrar o pedido.";
  if (!ehUuid(c.submission_id)) erros.form = "Recarregue a página e tente de novo.";
  const nome = typeof c.nome === "string" ? c.nome.trim().slice(0, 80) : "";
  if (Object.keys(erros).length || !curso || !cidade || !tel.ok) return { ok: false, erros };
  return {
    ok: true,
    pedido: { curso: curso.id, cidade: cidade.nome, whatsapp: tel.e164, nome: nome || null, submission_id: c.submission_id as string, versao: AVISO_PRIVACIDADE_VERSAO },
  };
}
