import { brl } from "../proposal-marcelogomes/pagamento";
import { PROPOSTA_NICOLE, type ServicoFormanda } from "./config";

/**
 * Demonstração conceitual do site de formandas: monta eventos, soma SÓ as maquiagens e gera a
 * prévia da mensagem que a Nicole receberia. Nada é enviado. Cabelo é apenas interesse (serviço
 * de profissionais parceiras, sem valor e sem disponibilidade garantida).
 */

export type Evento = {
  id: number;
  /** "aaaa-mm-dd" (input date) ou "" */
  data: string;
  /** "hh:mm" (input time) ou "" */
  horario: string;
  servico: ServicoFormanda["id"] | null;
  cabelo: boolean;
};

export const servicoPorId = (id: Evento["servico"]) => PROPOSTA_NICOLE.formandas.find((s) => s.id === id) ?? null;

export const totalMaquiagens = (eventos: Evento[]) => eventos.reduce((t, e) => t + (servicoPorId(e.servico)?.valor ?? 0), 0);

export function dataBR(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

export const dois = (n: number) => String(n).padStart(2, "0");

export function mensagemFormanda(eventos: Evento[], destinataria = PROPOSTA_NICOLE.cliente.primeiroNome) {
  const linhas = [`Olá, ${destinataria}! Gostaria de solicitar os seguintes serviços:`];
  eventos.forEach((e, i) => {
    const s = servicoPorId(e.servico);
    linhas.push("", `EVENTO ${dois(i + 1)}`);
    linhas.push(`Data: ${dataBR(e.data) || "a informar"}${e.horario ? ` · Horário pretendido: ${e.horario}` : ""}`);
    linhas.push(s ? `${s.nome} — ${brl(s.valor)}` : "Maquiagem: a escolher");
    linhas.push(`Interesse em cabelo: ${e.cabelo ? "Sim" : "Não"}.`);
  });
  linhas.push("", `TOTAL DAS MAQUIAGENS: ${brl(totalMaquiagens(eventos))}`);
  if (eventos.some((e) => e.cabelo)) linhas.push("Cabelo: valor e disponibilidade a confirmar com a profissional parceira.");
  return linhas.join("\n");
}
