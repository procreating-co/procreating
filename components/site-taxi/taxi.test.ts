import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { TAXI, linkTelefone, linkWhatsapp, montarMensagem, pronto, telefoneLegivel, type Profissional } from "./config";

const fontes = fs.readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts")).map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
/** Só o que chega à página: sem comentários (onde ficam as regras de conteúdo). */
const visivel = fontes.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("site do táxi", () => {
  it("monta a mensagem do WhatsApp sem campos médicos", () => {
    const m = montarMensagem({ origem: " Rua A, 10 ", destino: "Hospital", data: "2027-01-05", horario: "14:30", observacoes: "" }, null);
    expect(m).toBe("Olá! Gostaria de agendar uma corrida.\n\nOrigem: Rua A, 10\nDestino: Hospital\nData: 05/01/2027\nHorário: 14:30");
    expect(montarMensagem({ origem: "a", destino: "b", data: "2027-01-05", horario: "08:00", observacoes: "cadeira dobrável" }, "João")).toMatch(/^Olá, João![\s\S]*\n\nObservações: cadeira dobrável$/);
    expect(visivel).not.toMatch(/name="(diagnostico|cid|laudo|doenca|deficiencia)"/i);
  });

  it("links só existem com número confirmado", () => {
    expect(linkWhatsapp("oi", null)).toBeNull();
    expect(linkWhatsapp("Olá & até", "5551999999999")).toBe("https://wa.me/5551999999999?text=Ol%C3%A1%20%26%20at%C3%A9");
    expect(linkTelefone(null)).toBeNull();
    expect(telefoneLegivel("5551999999999")).toBe("(51) 99999-9999");
  });

  it("fica fora do Google até nome, contato e cidade serem confirmados", () => {
    const base: Profissional = { ...TAXI };
    expect(pronto({ ...base, nome: null })).toBe(false);
    expect(pronto({ ...base, nome: "João", whatsapp: "5551999999999", cidadeBase: "Porto Alegre" })).toBe(true);
  });

  it("não afirma adaptação nem inventa dados", () => {
    expect(visivel).not.toMatch(/t[áa]xi adaptado|ve[íi]culo adaptado|rampa|elevador|plataforma elevat/i);
    if (!TAXI.whatsapp) expect(visivel).not.toMatch(/wa\.me\/55\d{10,11}/);
  });
});
