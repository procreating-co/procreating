-- Portal do projeto GETESP (`/clientes/marcelogomes/projeto`): evolui a reunião estratégica
-- (20261216220000) com dois perfis de acesso, respostas do diagnóstico e liberação de etapas.
--
-- PERFIS. Cada projeto tem dois códigos independentes: `equipe` (o que já existia) e `cliente`. O perfil
-- fica gravado na sessão e é conferido AQUI, em cada função: a chave anônima é pública, então a regra
-- não pode depender da interface nem da API do site.
--   cliente: lê o próprio diagnóstico e só os registros das etapas liberadas; grava só respostas e
--            aprovações (estas, apenas em etapa liberada para aprovação).
--   equipe:  lê tudo; grava registros e etapas. Não altera as respostas do cliente.
--
-- Para definir ou trocar um código (SQL Editor, como postgres; encerra só as sessões daquele perfil):
--   select public.portal_definir_codigo('getesp-marcelo-gomes', 'cliente', 'NOVO-CODIGO');
--   select public.portal_definir_codigo('getesp-marcelo-gomes', 'equipe',  'NOVO-CODIGO');
--
-- Migration aditiva e reaplicável: não apaga nem altera nenhum registro existente.

alter table public.reuniao_projetos add column if not exists codigo_cliente_hash text;

-- Sessões abertas antes desta migration usaram o código da equipe.
alter table public.reuniao_sessoes add column if not exists perfil text;
update public.reuniao_sessoes set perfil = 'equipe' where perfil is null;
alter table public.reuniao_sessoes alter column perfil set not null;
alter table public.reuniao_sessoes drop constraint if exists reuniao_sessoes_perfil_check;
alter table public.reuniao_sessoes add constraint reuniao_sessoes_perfil_check check (perfil in ('equipe', 'cliente'));

create table if not exists public.portal_respostas (
  projeto_id     uuid not null references public.reuniao_projetos (id) on delete restrict,
  pergunta_id    text not null check (pergunta_id ~ '^[a-z0-9.-]{1,60}$'),
  secao_id       text not null check (secao_id ~ '^[a-z0-9-]{1,40}$'),
  texto          text not null check (char_length(texto) <= 50000),
  versao         int  not null default 1,
  respondido_por text not null default 'cliente',
  origem         text not null,    -- aba que gravou a versão atual
  sequencia      bigint not null,  -- ordem das gravações dentro da mesma aba
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  primary key (projeto_id, pergunta_id)
);

-- Versões substituídas: rede de segurança contra sobrescrita ou exclusão acidental.
create table if not exists public.portal_respostas_historico (
  id          bigint generated always as identity primary key,
  projeto_id  uuid not null references public.reuniao_projetos (id) on delete restrict,
  pergunta_id text not null,
  versao      int  not null,
  texto       text not null,
  gravado_em  timestamptz not null
);
create index if not exists portal_respostas_historico_idx on public.portal_respostas_historico (projeto_id, pergunta_id, versao);

create table if not exists public.portal_etapas (
  projeto_id    uuid not null references public.reuniao_projetos (id) on delete restrict,
  etapa_id      text not null check (etapa_id in ('diagnostico','planejamento','roteiros','validacao','producao','pos','digital','entrega','cronograma')),
  status        text not null default 'bloqueada' check (status in ('bloqueada','disponivel','em_andamento','aguardando_cliente','em_revisao','concluida')),
  acesso        text not null default 'bloqueada' check (acesso in ('bloqueada','visualizacao','aprovacao','concluida')),
  liberada_em   timestamptz,
  liberada_por  text,
  atualizado_em timestamptz not null default now(),
  primary key (projeto_id, etapa_id)
);

-- Só inserção: a decisão mais recente vale, as anteriores permanecem como registro.
create table if not exists public.portal_aprovacoes (
  id         bigint generated always as identity primary key,
  projeto_id uuid not null references public.reuniao_projetos (id) on delete restrict,
  etapa_id   text not null,
  item_id    text not null check (item_id ~ '^[A-Za-z0-9-]{1,40}$'),
  decisao    text not null check (decisao in ('aprovado','ajustes')),
  comentario text not null default '' check (char_length(comentario) <= 5000),
  criado_em  timestamptz not null default now()
);
create index if not exists portal_aprovacoes_projeto_idx on public.portal_aprovacoes (projeto_id, etapa_id, item_id, id);

alter table public.portal_respostas           enable row level security;
alter table public.portal_respostas_historico enable row level security;
alter table public.portal_etapas              enable row level security;
alter table public.portal_aprovacoes          enable row level security;
revoke all on public.portal_respostas, public.portal_respostas_historico, public.portal_etapas, public.portal_aprovacoes from public, anon, authenticated;

insert into public.portal_etapas (projeto_id, etapa_id, status, acesso)
select p.id, e.id, case e.id when 'diagnostico' then 'disponivel' else 'bloqueada' end, case e.id when 'diagnostico' then 'visualizacao' else 'bloqueada' end
  from public.reuniao_projetos p,
       unnest(array['diagnostico','planejamento','roteiros','validacao','producao','pos','digital','entrega','cronograma']) as e(id)
 where p.slug = 'getesp-marcelo-gomes'
on conflict (projeto_id, etapa_id) do nothing;

-- ── Acesso ─────────────────────────────────────────────────────────────────────────────────────

create or replace function public.portal_definir_codigo(p_slug text, p_perfil text, p_codigo text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v public.reuniao_projetos;
  v_codigo text := upper(trim(p_codigo));
  v_outro text;
begin
  if p_perfil is null or p_perfil not in ('equipe', 'cliente') then raise exception 'Perfil inválido: use equipe ou cliente.'; end if;
  if v_codigo is null or char_length(v_codigo) < 10 then raise exception 'O código precisa ter ao menos 10 caracteres.'; end if;
  select * into v from public.reuniao_projetos where slug = p_slug for update;
  if v.id is null then raise exception 'Projeto % não existe.', p_slug; end if;
  v_outro := case p_perfil when 'equipe' then v.codigo_cliente_hash else v.codigo_hash end;
  if v_outro is not null and extensions.crypt(v_codigo, v_outro) = v_outro then
    raise exception 'O código do cliente e o da equipe precisam ser diferentes.';
  end if;
  if p_perfil = 'equipe' then
    update public.reuniao_projetos set codigo_hash = extensions.crypt(v_codigo, extensions.gen_salt('bf', 10)), falhas = 0, falhas_desde = null where id = v.id;
  else
    update public.reuniao_projetos set codigo_cliente_hash = extensions.crypt(v_codigo, extensions.gen_salt('bf', 10)), falhas = 0, falhas_desde = null where id = v.id;
  end if;
  delete from public.reuniao_sessoes where projeto_id = v.id and perfil = p_perfil;
end $$;

-- Mantida por compatibilidade: sempre foi o código da equipe.
create or replace function public.reuniao_definir_codigo(p_slug text, p_codigo text)
returns void language sql security definer set search_path = '' as $$
  select public.portal_definir_codigo(p_slug, 'equipe', p_codigo);
$$;

-- Interna: projeto e perfil da sessão válida; nenhuma linha se inválida.
create or replace function public.portal_sessao(p_slug text, p_token text)
returns table (projeto uuid, perfil text) language sql stable security definer set search_path = '' as $$
  select p.id, s.perfil
    from public.reuniao_sessoes s
    join public.reuniao_projetos p on p.id = s.projeto_id
   where p.slug = p_slug
     and s.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
     and s.expira_em > now();
$$;

create or replace function public.reuniao_entrar(p_slug text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.reuniao_projetos;
  v_codigo text := upper(trim(p_codigo));
  v_perfil text;
  v_token text;
begin
  select * into v from public.reuniao_projetos where slug = p_slug for update;
  if v.id is null or (v.codigo_hash is null and v.codigo_cliente_hash is null) then
    return jsonb_build_object('situacao', 'indisponivel');
  end if;
  if v.falhas_desde is null or v.falhas_desde < now() - interval '15 minutes' then
    v.falhas := 0;
    v.falhas_desde := now();
  end if;
  if v.falhas >= 30 then
    return jsonb_build_object('situacao', 'bloqueado');
  end if;
  if char_length(p_codigo) <= 72 then
    if v.codigo_cliente_hash is not null and extensions.crypt(v_codigo, v.codigo_cliente_hash) = v.codigo_cliente_hash then v_perfil := 'cliente';
    elsif v.codigo_hash is not null and extensions.crypt(v_codigo, v.codigo_hash) = v.codigo_hash then v_perfil := 'equipe';
    end if;
  end if;
  if v_perfil is null then
    update public.reuniao_projetos set falhas = v.falhas + 1, falhas_desde = v.falhas_desde where id = v.id;
    return jsonb_build_object('situacao', 'codigo_invalido');
  end if;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  delete from public.reuniao_sessoes where projeto_id = v.id and expira_em < now();
  insert into public.reuniao_sessoes (token_hash, projeto_id, perfil, expira_em)
  values (encode(sha256(convert_to(v_token, 'UTF8')), 'hex'), v.id, v_perfil, now() + interval '60 days');
  return jsonb_build_object('situacao', 'ok', 'token', v_token, 'perfil', v_perfil);
end $$;

-- ── Leitura ────────────────────────────────────────────────────────────────────────────────────

-- Interna: quais registros operacionais cada etapa liberada mostra ao cliente. Lista do que PODE sair;
-- tudo o que não estiver aqui (checklists internos, pendências, responsáveis) nunca chega a ele.
create or replace function public.portal_chave_da_etapa(p_etapa text, p_chave text)
returns boolean language sql immutable set search_path = '' as $$
  select case p_etapa
    when 'planejamento' then p_chave in ('mapa.url', 'dec.publico', 'dec.oferta', 'dec.mensagem')
    when 'roteiros'     then p_chave ~ '^video\.[A-Z0-9]+\.(status|roteiro)$'
    when 'validacao'    then p_chave ~ '^video\.[A-Z0-9]+\.(status|roteiro)$'
    when 'producao'     then p_chave in ('capt.data', 'capt.inicio', 'capt.termino', 'capt.local', 'capt.status')
    when 'pos'          then p_chave ~ '^video\.[A-Z0-9]+\.(status|previa)$'
    when 'digital'      then p_chave ~ '^chk\.vitrine\.'
    when 'entrega'      then p_chave ~ '^(video\.[A-Z0-9]+\.status$|chk\.vitrine\.)'
    when 'cronograma'   then p_chave ~ '^crono\.[a-z]+\.(inicio|fim|hora|status)$'
    else false
  end;
$$;

create or replace function public.reuniao_ler(p_slug text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s record;
  v_estado jsonb;
begin
  select * into s from public.portal_sessao(p_slug, p_token);
  if s.projeto is null then return null; end if;

  select jsonb_build_object(
    'estado', coalesce(jsonb_object_agg(r.chave, r.valor), '{}'::jsonb),
    'atualizado', coalesce(jsonb_object_agg(r.chave, (extract(epoch from r.atualizado_em) * 1000)::bigint), '{}'::jsonb)
  ) into v_estado
  from public.reuniao_registros r
  where r.projeto_id = s.projeto
    and (
      s.perfil = 'equipe'
      or r.chave = 'crono.entrega.fim'
      or exists (select 1 from public.portal_etapas e where e.projeto_id = s.projeto and e.acesso <> 'bloqueada' and public.portal_chave_da_etapa(e.etapa_id, r.chave))
    );

  return v_estado || jsonb_build_object(
    'perfil', s.perfil,
    'respostas', (
      select coalesce(jsonb_object_agg(r.pergunta_id, jsonb_build_object('texto', r.texto, 'versao', r.versao, 'em', (extract(epoch from r.atualizado_em) * 1000)::bigint)), '{}'::jsonb)
        from public.portal_respostas r where r.projeto_id = s.projeto
    ),
    'etapas', (
      select coalesce(jsonb_object_agg(e.etapa_id, jsonb_build_object('status', e.status, 'acesso', e.acesso, 'liberada_em', (extract(epoch from e.liberada_em) * 1000)::bigint, 'em', (extract(epoch from e.atualizado_em) * 1000)::bigint)), '{}'::jsonb)
        from public.portal_etapas e where e.projeto_id = s.projeto
    ),
    'aprovacoes', (
      select coalesce(jsonb_agg(jsonb_build_object('etapa', a.etapa_id, 'item', a.item_id, 'decisao', a.decisao, 'comentario', a.comentario, 'em', (extract(epoch from a.criado_em) * 1000)::bigint) order by a.id), '[]'::jsonb)
        from public.portal_aprovacoes a
        join public.portal_etapas e on e.projeto_id = a.projeto_id and e.etapa_id = a.etapa_id
       where a.projeto_id = s.projeto and (s.perfil = 'equipe' or e.acesso <> 'bloqueada')
    )
  );
end $$;

-- ── Gravação ───────────────────────────────────────────────────────────────────────────────────

-- Registros operacionais: somente equipe. Cliente recebe 42501 (a API responde 403).
create or replace function public.reuniao_salvar(p_slug text, p_token text, p_itens jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  s record;
begin
  select * into s from public.portal_sessao(p_slug, p_token);
  if s.projeto is null then return false; end if;
  if s.perfil <> 'equipe' then raise exception 'Somente a equipe altera estes registros.' using errcode = '42501'; end if;
  if jsonb_typeof(p_itens) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_itens)) > 300 then
    raise exception 'Lote inválido.';
  end if;

  delete from public.reuniao_registros r
   using jsonb_each(p_itens) i
   where r.projeto_id = s.projeto and r.chave = i.key and jsonb_typeof(i.value) = 'null';

  insert into public.reuniao_registros (projeto_id, chave, valor)
  select s.projeto, i.key, i.value from jsonb_each(p_itens) i where jsonb_typeof(i.value) <> 'null' order by i.key
  on conflict (projeto_id, chave) do update set valor = excluded.valor, atualizado_em = now();

  if (select count(*) from public.reuniao_registros where projeto_id = s.projeto) > 2000 then
    raise exception 'Limite de registros do projeto atingido.';
  end if;
  return true;
end $$;

-- Respostas do diagnóstico. p_itens: [{id, secao, texto, base, origem, seq}], onde `base` é a versão
-- sobre a qual a pessoa escreveu. Se outro aparelho gravou depois dela, nada é sobrescrito: volta
-- 'conflito' com o texto do banco para a pessoa decidir. null = sessão inválida.
create or replace function public.portal_responder(p_slug text, p_token text, p_itens jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s record;
  i record;
  v public.portal_respostas;
  v_saida jsonb := '{}'::jsonb;
  v_status text;
begin
  select * into s from public.portal_sessao(p_slug, p_token);
  if s.projeto is null then return null; end if;
  if s.perfil <> 'cliente' then raise exception 'Somente o cliente responde ao diagnóstico.' using errcode = '42501'; end if;
  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) not between 1 and 60 then raise exception 'Lote inválido.'; end if;

  -- trava a etapa: serializa gravações simultâneas e o encerramento do diagnóstico
  select e.status into v_status from public.portal_etapas e where e.projeto_id = s.projeto and e.etapa_id = 'diagnostico' for update;
  if v_status is null or v_status = 'concluida' then return jsonb_build_object('situacao', 'encerrado'); end if;

  for i in select * from jsonb_to_recordset(p_itens) as x(id text, secao text, texto text, base int, origem text, seq bigint) loop
    if i.id is null or i.secao is null or i.texto is null or i.base is null or i.origem is null or i.seq is null or char_length(i.origem) > 60 then raise exception 'Item inválido.'; end if;
    select * into v from public.portal_respostas r where r.projeto_id = s.projeto and r.pergunta_id = i.id;
    if v.projeto_id is null then
      insert into public.portal_respostas (projeto_id, pergunta_id, secao_id, texto, respondido_por, origem, sequencia)
      values (s.projeto, i.id, i.secao, i.texto, s.perfil, i.origem, i.seq) returning * into v;
    elsif v.texto = i.texto or (v.origem = i.origem and i.seq <= v.sequencia) then
      null; -- já gravado, ou envio atrasado da mesma aba: vale o mais recente
    elsif v.versao = i.base or v.origem = i.origem then
      if v.origem <> i.origem or v.atualizado_em < now() - interval '5 minutes' or char_length(i.texto) < char_length(v.texto) / 2 then
        insert into public.portal_respostas_historico (projeto_id, pergunta_id, versao, texto, gravado_em)
        values (s.projeto, v.pergunta_id, v.versao, v.texto, v.atualizado_em);
      end if;
      update public.portal_respostas r
         set texto = i.texto, secao_id = i.secao, versao = v.versao + 1, respondido_por = s.perfil, origem = i.origem, sequencia = i.seq, atualizado_em = now()
       where r.projeto_id = s.projeto and r.pergunta_id = i.id returning * into v;
    else
      v_saida := v_saida || jsonb_build_object(i.id, jsonb_build_object('situacao', 'conflito', 'versao', v.versao, 'texto', v.texto, 'em', (extract(epoch from v.atualizado_em) * 1000)::bigint));
      continue;
    end if;
    v_saida := v_saida || jsonb_build_object(i.id, jsonb_build_object('situacao', 'ok', 'versao', v.versao, 'em', (extract(epoch from v.atualizado_em) * 1000)::bigint));
  end loop;

  if (select count(*) from public.portal_respostas where projeto_id = s.projeto) > 200 then raise exception 'Limite de respostas atingido.'; end if;
  if v_status = 'disponivel' then
    update public.portal_etapas set status = 'em_andamento', atualizado_em = now() where projeto_id = s.projeto and etapa_id = 'diagnostico';
  end if;
  return jsonb_build_object('situacao', 'ok', 'itens', v_saida);
end $$;

-- Liberação e status: ato deliberado da equipe, uma etapa por vez. Nada é liberado automaticamente.
create or replace function public.portal_definir_etapa(p_slug text, p_token text, p_etapa text, p_status text, p_acesso text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  s record;
  e public.portal_etapas;
begin
  select * into s from public.portal_sessao(p_slug, p_token);
  if s.projeto is null then return false; end if;
  if s.perfil <> 'equipe' then raise exception 'Somente a equipe gerencia as etapas.' using errcode = '42501'; end if;
  select * into e from public.portal_etapas x where x.projeto_id = s.projeto and x.etapa_id = p_etapa for update;
  if e.projeto_id is null then raise exception 'Etapa desconhecida.'; end if;

  if p_etapa = 'diagnostico' then
    p_acesso := null; -- o diagnóstico é sempre visível; encerrar ou reabrir é pelo status
    if p_status = 'bloqueada' then raise exception 'O diagnóstico não pode ser bloqueado.'; end if;
  end if;
  if p_acesso is not null and p_acesso <> e.acesso then
    if p_acesso = 'bloqueada' then
      e.liberada_em := null; e.liberada_por := null;
      if e.status = 'disponivel' and p_status is null then p_status := 'bloqueada'; end if;
    else
      if e.acesso = 'bloqueada' then e.liberada_em := now(); e.liberada_por := s.perfil; end if;
      if p_acesso = 'concluida' then p_status := 'concluida';
      elsif e.status = 'bloqueada' and p_status is null then p_status := 'disponivel'; end if;
    end if;
    e.acesso := p_acesso;
  end if;
  e.status := coalesce(p_status, e.status);
  -- coerência: etapa reaberta deixa de constar como concluída para o cliente
  if e.acesso = 'concluida' and e.status <> 'concluida' then e.acesso := 'visualizacao'; end if;
  if e.acesso <> 'bloqueada' and e.status = 'bloqueada' then raise exception 'Bloqueie o acesso do cliente antes de marcar a etapa como bloqueada.'; end if;

  update public.portal_etapas x
     set status = e.status, acesso = e.acesso, liberada_em = e.liberada_em, liberada_por = e.liberada_por, atualizado_em = now()
   where x.projeto_id = s.projeto and x.etapa_id = p_etapa;
  return true;
end $$;

-- Aprovação do cliente: só em etapa que a equipe liberou para aprovação. Não altera status de produção.
create or replace function public.portal_aprovar(p_slug text, p_token text, p_etapa text, p_item text, p_decisao text, p_comentario text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  s record;
begin
  select * into s from public.portal_sessao(p_slug, p_token);
  if s.projeto is null then return false; end if;
  if s.perfil <> 'cliente'
     or not exists (select 1 from public.portal_etapas e where e.projeto_id = s.projeto and e.etapa_id = p_etapa and e.acesso = 'aprovacao' for share) then
    raise exception 'Etapa não liberada para aprovação.' using errcode = '42501';
  end if;
  if (select count(*) from public.portal_aprovacoes where projeto_id = s.projeto) >= 1000 then raise exception 'Limite de aprovações atingido.'; end if;
  insert into public.portal_aprovacoes (projeto_id, etapa_id, item_id, decisao, comentario) values (s.projeto, p_etapa, p_item, p_decisao, coalesce(p_comentario, ''));
  return true;
end $$;

-- Toda função nasce executável por PUBLIC: fecha tudo e reabre só o necessário.
revoke execute on function public.portal_definir_codigo(text, text, text)                  from public, anon, authenticated;
revoke execute on function public.reuniao_definir_codigo(text, text)                       from public, anon, authenticated;
revoke execute on function public.portal_sessao(text, text)                                from public, anon, authenticated;
revoke execute on function public.portal_chave_da_etapa(text, text)                        from public, anon, authenticated;
revoke execute on function public.portal_responder(text, text, jsonb)                      from public, authenticated;
revoke execute on function public.portal_definir_etapa(text, text, text, text, text)       from public, authenticated;
revoke execute on function public.portal_aprovar(text, text, text, text, text, text)       from public, authenticated;
grant execute on function public.portal_responder(text, text, jsonb)                to anon;
grant execute on function public.portal_definir_etapa(text, text, text, text, text) to anon;
grant execute on function public.portal_aprovar(text, text, text, text, text, text) to anon;
