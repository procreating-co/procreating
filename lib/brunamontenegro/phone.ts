/**
 * Normalização de telefone brasileiro para E.164 (+55DDDNÚMERO).
 * Valida DDD e quantidade de dígitos. O WhatsApp (canal de retorno) é celular — 11 dígitos com o
 * 9 após o DDD; aceita também fixo de 10 dígitos. `digits` (sem o +) é o formato para `wa.me`.
 */
const VALID_DDD = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  "21", "22", "24", "27", "28",
  "31", "32", "33", "34", "35", "37", "38",
  "41", "42", "43", "44", "45", "46", "47", "48", "49",
  "51", "53", "54", "55",
  "61", "62", "63", "64", "65", "66", "67", "68", "69",
  "71", "73", "74", "75", "77", "79",
  "81", "82", "83", "84", "85", "86", "87", "88", "89",
  "91", "92", "93", "94", "95", "96", "97", "98", "99",
]);

export type PhoneResult = { ok: true; e164: string; digits: string } | { ok: false; error: string };

export function normalizeBrPhone(raw: string): PhoneResult {
  let d = (raw || "").replace(/\D/g, "");
  if (d.startsWith("55") && d.length > 11) d = d.slice(2); // remove código do país, se vier junto
  if (d.length !== 10 && d.length !== 11) {
    return { ok: false, error: "Informe o WhatsApp com DDD (apenas números)." };
  }
  const ddd = d.slice(0, 2);
  if (!VALID_DDD.has(ddd)) return { ok: false, error: "DDD inválido. Confira o número." };
  if (d.length === 11 && d[2] !== "9") {
    return { ok: false, error: "Número de celular inválido. Confira o WhatsApp." };
  }
  return { ok: true, e164: `+55${d}`, digits: `55${d}` };
}

/** Converte E.164 (+55...) de volta para dígitos usados em `wa.me`. */
export function e164ToWaDigits(e164: string): string {
  return (e164 || "").replace(/\D/g, "");
}
