import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { A_BORDO, ARQUIVO, DEPOIMENTOS, EMPRESA, FOTOS, PEDIDO_VAZIO, linkTelefone, linkWhatsapp, montarMensagem, telefoneLegivel } from "./config";

const fontes = fs.readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts")).map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
/** Só o que chega à página: sem comentários (onde ficam as regras de conteúdo). */
const visivel = fontes.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const publico = path.join(__dirname, "../../public");

describe("site da Exclusivo Táxi Cadeirante", () => {
  it("monta a mensagem do WhatsApp com o trajeto e sem campos médicos", () => {
    const m = montarMensagem({ ...PEDIDO_VAZIO, origem: " Rua A, 10 ", destino: "Hospital", data: "2027-01-05", horario: "14:30" });
    expect(m).toBe("Olá! Gostaria de solicitar um orçamento de transporte.\n\nOrigem: Rua A, 10\nDestino: Hospital\nData: 05/01/2027\nHorário: 14:30");
    const completa = montarMensagem({ origem: "a", destino: "b", data: "2027-01-05", horario: "08:00", acompanhantes: "2", embarque: "escada", observacoes: "volta às 11h" });
    expect(completa).toMatch(/Acompanhantes: 2\nEmbarque: escada\n\nObservações: volta às 11h$/);
    expect(visivel).not.toMatch(/name="(diagnostico|cid|laudo|doenca|deficiencia)"/i);
  });

  it("abre o WhatsApp principal com a mensagem codificada", () => {
    expect(EMPRESA.whatsapp).toBe("5551997025543");
    expect(EMPRESA.whatsapp2).toBe("5551992211301");
    expect(linkWhatsapp("Olá & até")).toBe("https://wa.me/5551997025543?text=Ol%C3%A1%20%26%20at%C3%A9");
    expect(linkTelefone(EMPRESA.whatsapp2)).toBe("tel:+5551992211301");
    expect(telefoneLegivel(EMPRESA.whatsapp)).toBe("(51) 99702-5543");
    // o site antigo tem um link sem o 9 (555197025543): não repetir
    expect(visivel).not.toMatch(/555197025543\b/);
  });

  it("não publica estatística sem confirmação nem placeholder", () => {
    expect(visivel).not.toMatch(/20\.?000|30\.?000|\+\s?20 mil|\+\s?30 mil/i);
    expect(visivel).not.toMatch(/A confirmar|Fotografia a enviar|Atendimento PCD/);
  });

  it("todas as fotos existem em public/", () => {
    for (const f of [...Object.values(FOTOS), ...Object.values(ARQUIVO)]) {
      expect(fs.existsSync(path.join(publico, f.src)), f.src).toBe(true);
      expect(f.alt.length).toBeGreaterThan(20);
    }
    for (const f of ["logo.png", "logo-claro.png", "simbolo.png"]) expect(fs.existsSync(path.join(publico, "images/site-taxi", f))).toBe(true);
  });

  it("hero com H1 e H2 exatos e blocos na ordem pedida", () => {
    expect(fontes).toContain('["Sua mobilidade", "em boas mãos."]');
    expect(fontes).toContain("Transporte adaptado, atendimento especializado e respeito às necessidades de cada passageiro.");
    const main = fontes.slice(fontes.indexOf('<main id="conteudo"'));
    const ordem = ["<Hero />", "<Veiculo />", "<ComoFunciona />", "<Destinos />", "<Area />", "<Agendar />", "<Depoimentos />", "<Empresa />", "<Galeria />", "<Perguntas />"].map((c) => main.indexOf(c));
    expect(ordem.every((v, i) => v >= 0 && (i === 0 || v > ordem[i - 1]))).toBe(true);
  });

  it("todas as fotos novas existem", () => {
    for (const f of Object.values(A_BORDO)) expect(fs.existsSync(path.join(publico, f.src)), f.src).toBe(true);
  });

  it("sem rótulos de capítulo, sem legendas do carro antigo e sem foto de passageira", () => {
    expect(visivel).not.toMatch(/Nossos valores|veículo anterior|Fotos “arquivo”|Conheça a frota|<Abertura n=/);
    expect(visivel).not.toContain("FOTOS.embarque");
  });

  it("todo botão de ação abre o painel com o formulário", () => {
    expect(fontes).toContain("<PainelAgendamento />");
    expect(visivel).not.toMatch(/<Acao /);
    expect(visivel).not.toContain("Mais do que destinos");
  });

  it("depoimentos têm autor e texto reais do site oficial", () => {
    expect(DEPOIMENTOS.length).toBeGreaterThanOrEqual(5);
    for (const d of DEPOIMENTOS) expect(d.autor && d.texto).toBeTruthy();
    expect(DEPOIMENTOS.map((d) => d.autor)).toContain("Kenia Cajal");
  });
});
