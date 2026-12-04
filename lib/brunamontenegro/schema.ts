import { z } from "zod";

/**
 * Validação (Zod) do formulário da LP da Bruna Montenegro — usada no servidor.
 * Coleta mínima: nome, WhatsApp, cidade/estado + duas escolhas opcionais e a ciência do aviso de
 * privacidade. Nada de e-mail do visitante, documentos, dados de saúde ou relatos (ver §12/§19).
 */
export const PRIVACY_NOTICE_VERSION = "2026-12-04";
export const LEAD_SOURCE = "lp-brunamontenegro";

export const EMPLOYMENT_OPTIONS = [
  "Estou trabalhando atualmente",
  "Fui demitido(a)",
  "Pedi demissão",
  "Outra situação",
  "Prefiro informar durante o atendimento",
] as const;

export const SUBJECT_OPTIONS = [
  "Assédio moral no trabalho",
  "Demissão e verbas rescisórias",
  "Horas extras e adicionais",
  "Trabalho sem carteira assinada",
  "Direitos relacionados à maternidade",
  "Acordos trabalhistas",
  "Outro assunto",
  "Prefiro informar durante o atendimento",
] as const;

// Select opcional: aceita vazio/ausente ou um dos valores permitidos; qualquer outra coisa vira null.
const optionalChoice = (opts: readonly string[]) =>
  z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && (opts as readonly string[]).includes(v) ? v : null));

export const leadSchema = z.object({
  full_name: z.string().trim().min(2, "Informe seu nome completo.").max(160, "Nome muito longo."),
  whatsapp: z.string().trim().min(8, "Informe um WhatsApp válido.").max(24, "WhatsApp inválido."),
  location: z.string().trim().min(2, "Informe cidade e estado.").max(160, "Localização muito longa."),
  employment_status: optionalChoice(EMPLOYMENT_OPTIONS),
  subject: optionalChoice(SUBJECT_OPTIONS),
  privacy_acknowledged: z.literal(true, {
    errorMap: () => ({ message: "É necessário confirmar a ciência do aviso de privacidade." }),
  }),
  submission_id: z.string().uuid("Submissão inválida."),
  utm: z
    .object({
      source: z.string().trim().max(150).optional(),
      medium: z.string().trim().max(150).optional(),
      campaign: z.string().trim().max(200).optional(),
      content: z.string().trim().max(200).optional(),
      term: z.string().trim().max(200).optional(),
    })
    .partial()
    .optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
