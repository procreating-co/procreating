-- Leads do formulário da landing page da Bruna Montenegro (/lp/brunamontenegro).
--
-- Tabela ISOLADA dos demais dados do projeto. RLS ligado e SEM policies públicas: os papéis
-- `anon` e `authenticated` (usados pela API pública do Supabase/PostgREST) não leem, inserem,
-- alteram nem excluem nada. A criação dos registros ocorre exclusivamente pelo backend com a
-- chave de serviço (service_role), que ignora o RLS. Uma futura interface administrativa
-- autenticada poderá receber uma policy de leitura específica — fora do escopo desta entrega.
--
-- Migration aditiva e não destrutiva: cria apenas objetos novos, não toca em tabelas existentes.

create extension if not exists "pgcrypto";

-- Trigger de updated_at com nome próprio, para não colidir com nada existente.
create or replace function public.bruna_montenegro_leads_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.bruna_montenegro_leads (
  id                            uuid primary key default gen_random_uuid(),
  created_at                    timestamptz not null default now(),
  updated_at                    timestamptz not null default now(),

  -- Dados mínimos do contato (coleta mínima — ver aviso de privacidade).
  full_name                     text not null check (char_length(full_name) between 2 and 160),
  whatsapp                      text not null check (char_length(whatsapp) between 8 and 20),  -- E.164 (+55...)
  city                          text check (char_length(city) <= 120),
  state                         text check (char_length(state) <= 60),
  employment_status             text check (char_length(employment_status) <= 80),
  subject                       text check (char_length(subject) <= 120),

  -- Ciência do aviso de privacidade (não é consentimento genérico).
  privacy_acknowledged_at       timestamptz not null,
  privacy_notice_version        text not null check (char_length(privacy_notice_version) <= 32),

  -- Acompanhamento do contato.
  status                        text not null default 'new'
                                  check (status in ('new', 'contacted', 'attended', 'closed')),
  source                        text check (char_length(source) <= 80),

  -- UTMs (comprimento limitado; sem query strings completas).
  utm_source                    text check (char_length(utm_source) <= 150),
  utm_medium                    text check (char_length(utm_medium) <= 150),
  utm_campaign                  text check (char_length(utm_campaign) <= 200),
  utm_content                   text check (char_length(utm_content) <= 200),
  utm_term                      text check (char_length(utm_term) <= 200),

  -- Idempotência (dedupe de retries/duplo clique) e rate limit (hash, não é IP cru).
  submission_id                 uuid not null unique,
  ip_hash                       text check (char_length(ip_hash) <= 64),

  -- Estado da notificação por e-mail (durabilidade / retry).
  notification_status           text not null default 'pending'
                                  check (notification_status in ('pending', 'processing', 'sent', 'failed')),
  notification_attempts         int not null default 0,
  notification_sent_at          timestamptz,
  notification_provider_id      text,
  last_notification_attempt_at  timestamptz
);

comment on table public.bruna_montenegro_leads is
  'Leads do formulário da LP /lp/brunamontenegro. RLS sem policies públicas: acesso só via service_role (backend).';

create index if not exists idx_bml_created_at
  on public.bruna_montenegro_leads (created_at desc);

-- Fila de notificações pendentes/falhas (para o retry durável).
create index if not exists idx_bml_notification_queue
  on public.bruna_montenegro_leads (notification_status, last_notification_attempt_at)
  where notification_status in ('pending', 'failed');

-- Rate limit por origem (hash) em janela recente.
create index if not exists idx_bml_ip_hash_recent
  on public.bruna_montenegro_leads (ip_hash, created_at desc);

drop trigger if exists trg_bml_updated_at on public.bruna_montenegro_leads;
create trigger trg_bml_updated_at
  before update on public.bruna_montenegro_leads
  for each row execute function public.bruna_montenegro_leads_set_updated_at();

-- RLS ligado, sem nenhuma policy → nenhum acesso por anon/authenticated. service_role ignora RLS.
alter table public.bruna_montenegro_leads enable row level security;
