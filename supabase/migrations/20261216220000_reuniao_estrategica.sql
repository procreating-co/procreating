-- Reunião estratégica de projetos contratados (primeiro uso: GETESP / Marcelo Gomes,
-- `/clientes/marcelogomes/reuniaoestrategica`).
--
-- MODELO DE ACESSO. O painel interno é aberto e mantém visitantes sob uma sessão `authenticated`
-- de owner (ver `lib/admin/auth/auto-login.ts`), então uma policy "staff autenticado" NÃO protegeria
-- estes dados. Aqui as três tabelas ficam com RLS ligado, SEM policies e sem grants para
-- `anon`/`authenticated`: ninguém lê ou grava direto pela API. O único caminho são as funções
-- abaixo (security definer), que exigem o código de acesso do projeto ou uma sessão válida.
-- Não depende da chave service_role.
--
-- O código de acesso nunca é versionado. Para definir ou trocar (SQL Editor, como postgres):
--   select public.reuniao_definir_codigo('getesp-marcelo-gomes', 'NOVO-CODIGO');
-- A troca encerra todas as sessões abertas e não altera nenhum dado registrado.
--
-- Migration aditiva: só cria objetos novos, pode ser reaplicada sem apagar registros.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.reuniao_projetos (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  nome         text not null check (char_length(nome) <= 160),
  cliente      text not null check (char_length(cliente) <= 160),
  codigo_hash  text,                       -- bcrypt; null = acesso ainda não liberado
  falhas       int not null default 0,     -- tentativas erradas na janela atual
  falhas_desde timestamptz,
  criado_em    timestamptz not null default now()
);

-- Um registro por definição (checkbox, data, status, decisão). `chave` é o identificador estável
-- declarado em `components/reuniao-marcelogomes/estado.ts`. Gravar por chave evita que dois
-- dispositivos sobrescrevam o trabalho um do outro.
create table if not exists public.reuniao_registros (
  projeto_id    uuid not null references public.reuniao_projetos (id) on delete restrict,
  chave         text not null check (chave ~ '^[A-Za-z0-9_.-]{1,80}$'),
  valor         jsonb not null check (octet_length(valor::text) <= 4000),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (projeto_id, chave)
);

create table if not exists public.reuniao_sessoes (
  token_hash text primary key,
  projeto_id uuid not null references public.reuniao_projetos (id) on delete cascade,
  criado_em  timestamptz not null default now(),
  expira_em  timestamptz not null
);
create index if not exists reuniao_sessoes_projeto_idx on public.reuniao_sessoes (projeto_id);

alter table public.reuniao_projetos  enable row level security;
alter table public.reuniao_registros enable row level security;
alter table public.reuniao_sessoes   enable row level security;
revoke all on public.reuniao_projetos, public.reuniao_registros, public.reuniao_sessoes from public, anon, authenticated;

-- Uso administrativo (postgres / service_role).
create or replace function public.reuniao_definir_codigo(p_slug text, p_codigo text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if char_length(trim(p_codigo)) < 10 then
    raise exception 'O código precisa ter ao menos 10 caracteres.';
  end if;
  update public.reuniao_projetos
     set codigo_hash = extensions.crypt(upper(trim(p_codigo)), extensions.gen_salt('bf', 10)), falhas = 0, falhas_desde = null
   where slug = p_slug;
  if not found then raise exception 'Projeto % não existe.', p_slug; end if;
  delete from public.reuniao_sessoes s using public.reuniao_projetos p where p.id = s.projeto_id and p.slug = p_slug;
end $$;

-- Interna: id do projeto se a sessão for válida, senão null.
create or replace function public.reuniao_validar_sessao(p_slug text, p_token text)
returns uuid language sql stable security definer set search_path = '' as $$
  select p.id
    from public.reuniao_sessoes s
    join public.reuniao_projetos p on p.id = s.projeto_id
   where p.slug = p_slug
     and s.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
     and s.expira_em > now();
$$;

-- Troca o código por uma sessão de 60 dias. Após 30 erros em 15 minutos novas entradas são
-- recusadas até a janela passar (sessões já abertas continuam funcionando).
create or replace function public.reuniao_entrar(p_slug text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.reuniao_projetos;
  v_token text;
begin
  select * into v from public.reuniao_projetos where slug = p_slug for update;
  if v.id is null or v.codigo_hash is null then
    return jsonb_build_object('situacao', 'indisponivel');
  end if;
  if v.falhas_desde is null or v.falhas_desde < now() - interval '15 minutes' then
    v.falhas := 0;
    v.falhas_desde := now();
  end if;
  if v.falhas >= 30 then
    return jsonb_build_object('situacao', 'bloqueado');
  end if;
  if char_length(p_codigo) > 72 or extensions.crypt(upper(trim(p_codigo)), v.codigo_hash) <> v.codigo_hash then
    update public.reuniao_projetos set falhas = v.falhas + 1, falhas_desde = v.falhas_desde where id = v.id;
    return jsonb_build_object('situacao', 'codigo_invalido');
  end if;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  delete from public.reuniao_sessoes where projeto_id = v.id and expira_em < now();
  insert into public.reuniao_sessoes (token_hash, projeto_id, expira_em)
  values (encode(sha256(convert_to(v_token, 'UTF8')), 'hex'), v.id, now() + interval '60 days');
  return jsonb_build_object('situacao', 'ok', 'token', v_token);
end $$;

-- Estado completo do projeto, ou null sem sessão válida.
create or replace function public.reuniao_ler(p_slug text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_projeto uuid := public.reuniao_validar_sessao(p_slug, p_token);
begin
  if v_projeto is null then return null; end if;
  return (
    select jsonb_build_object(
      'estado', coalesce(jsonb_object_agg(chave, valor), '{}'::jsonb),
      'atualizado', coalesce(jsonb_object_agg(chave, (extract(epoch from atualizado_em) * 1000)::bigint), '{}'::jsonb)
    ) from public.reuniao_registros where projeto_id = v_projeto
  );
end $$;

-- Grava um lote numa transação: {"chave": valor}. Valor null remove o registro.
create or replace function public.reuniao_salvar(p_slug text, p_token text, p_itens jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_projeto uuid := public.reuniao_validar_sessao(p_slug, p_token);
begin
  if v_projeto is null then return false; end if;
  if jsonb_typeof(p_itens) <> 'object' or (select count(*) from jsonb_object_keys(p_itens)) > 300 then
    raise exception 'Lote inválido.';
  end if;

  delete from public.reuniao_registros r
   using jsonb_each(p_itens) i
   where r.projeto_id = v_projeto and r.chave = i.key and jsonb_typeof(i.value) = 'null';

  insert into public.reuniao_registros (projeto_id, chave, valor)
  select v_projeto, i.key, i.value from jsonb_each(p_itens) i where jsonb_typeof(i.value) <> 'null' order by i.key
  on conflict (projeto_id, chave) do update set valor = excluded.valor, atualizado_em = now();

  if (select count(*) from public.reuniao_registros where projeto_id = v_projeto) > 2000 then
    raise exception 'Limite de registros do projeto atingido.';
  end if;
  return true;
end $$;

create or replace function public.reuniao_sair(p_token text)
returns void language sql security definer set search_path = '' as $$
  delete from public.reuniao_sessoes where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
$$;

-- Toda função nasce executável por PUBLIC: fecha tudo e reabre só o necessário.
revoke execute on function public.reuniao_definir_codigo(text, text) from public, anon, authenticated;
revoke execute on function public.reuniao_validar_sessao(text, text) from public, anon, authenticated;
revoke execute on function public.reuniao_entrar(text, text)         from public, authenticated;
revoke execute on function public.reuniao_ler(text, text)            from public, authenticated;
revoke execute on function public.reuniao_salvar(text, text, jsonb)  from public, authenticated;
revoke execute on function public.reuniao_sair(text)                 from public, authenticated;
grant execute on function public.reuniao_entrar(text, text)        to anon;
grant execute on function public.reuniao_ler(text, text)           to anon;
grant execute on function public.reuniao_salvar(text, text, jsonb) to anon;
grant execute on function public.reuniao_sair(text)                to anon;

insert into public.reuniao_projetos (slug, nome, cliente)
values ('getesp-marcelo-gomes', 'Projeto de Posicionamento Digital', 'GETESP / Marcelo Gomes')
on conflict (slug) do nothing;
