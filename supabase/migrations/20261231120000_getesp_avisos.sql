-- Pedidos de aviso de nova turma do site da GETESP (/site/getesp): "Avise-me quando abrir
-- <curso> em <cidade>". Auditoria e direção criativa de 2026-12-31, item 9 do plano.
--
-- Tabela ISOLADA. RLS ligado e SEM policies: anon e authenticated não leem nem gravam nada.
-- Gravação e cancelamento só pelo backend (/api/getesp/avisos) com a chave de serviço.
-- Coleta mínima: curso, cidade, WhatsApp, nome opcional e a ciência do aviso de privacidade.
-- Cancelamento APAGA a linha (o token de cancelamento é entregue só a quem fez o pedido).
--
-- Migration aditiva e não destrutiva: cria apenas objetos novos.

create extension if not exists "pgcrypto";

create table if not exists public.getesp_avisos (
  id                        uuid primary key default gen_random_uuid(),
  created_at                timestamptz not null default now(),
  curso_id                  text not null check (char_length(curso_id) between 2 and 80),
  cidade                    text not null check (char_length(cidade) between 2 and 80),
  whatsapp                  text not null check (whatsapp ~ '^\+55[0-9]{10,11}$'),
  nome                      text check (char_length(nome) <= 80),
  privacy_acknowledged_at   timestamptz not null,
  privacy_notice_version    text not null check (char_length(privacy_notice_version) <= 32),
  -- pendente: ninguém avisou ainda · avisado: a equipe avisou quando a turma abriu.
  status                    text not null default 'pendente' check (status in ('pendente', 'avisado')),
  avisado_em                timestamptz,
  cancel_token              uuid not null unique default gen_random_uuid(),
  submission_id             uuid not null unique,
  ip_hash                   text check (char_length(ip_hash) <= 64)
);

comment on table public.getesp_avisos is
  'Pedidos de aviso de turma do site /site/getesp. RLS sem policies: acesso só via service_role (backend).';

create index if not exists idx_getesp_avisos_combinacao on public.getesp_avisos (curso_id, cidade, status);
create index if not exists idx_getesp_avisos_ip_recent on public.getesp_avisos (ip_hash, created_at desc);

alter table public.getesp_avisos enable row level security;
