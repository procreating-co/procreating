import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Acesso à tabela `bruna_montenegro_leads` pelo backend com a chave de serviço (ignora RLS).
 * A tabela não está nos tipos gerados do Supabase, então usamos o client sem o generic de
 * Database (consultas tipadas localmente por `BrunaLeadRow`). Nunca usar no cliente.
 */
export type NotificationStatus = "pending" | "processing" | "sent" | "failed";

export type BrunaLeadRow = {
  id: string;
  created_at: string;
  updated_at: string;
  full_name: string;
  whatsapp: string; // E.164
  city: string | null;
  state: string | null;
  employment_status: string | null;
  subject: string | null;
  privacy_acknowledged_at: string;
  privacy_notice_version: string;
  status: string;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  submission_id: string;
  ip_hash: string | null;
  notification_status: NotificationStatus;
  notification_attempts: number;
  notification_sent_at: string | null;
  notification_provider_id: string | null;
  last_notification_attempt_at: string | null;
};

export const BRUNA_LEADS_TABLE = "bruna_montenegro_leads";

/** Query builder da tabela de leads (client de serviço, sem generic de Database). */
export function brunaLeadsTable() {
  const client = createServiceClient() as unknown as SupabaseClient;
  return client.from(BRUNA_LEADS_TABLE);
}
