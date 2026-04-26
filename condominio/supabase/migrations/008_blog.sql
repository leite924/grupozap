-- CondoOS — Migration 008
-- Blog público da plataforma — SEO-first.
-- Idempotente.

do $$ begin
  create type status_post as enum ('rascunho', 'agendado', 'publicado', 'arquivado');
exception when duplicate_object then null; end $$;

-- ============================================================
-- TAGS
-- ============================================================
create table if not exists blog_tags (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  nome      text not null,
  descricao text
);

-- ============================================================
-- POSTS
-- ============================================================
create table if not exists blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  titulo          text not null,
  subtitulo       text,
  resumo          text not null,                       -- meta description (150-160 chars)
  conteudo_md     text not null,                       -- markdown do post
  capa_url        text,
  capa_alt        text,
  autor_nome      text not null default 'Equipe CondoOS',
  autor_avatar    text,
  status          status_post not null default 'rascunho',
  publicado_em    timestamptz,
  agendado_para   timestamptz,
  atualizado_em   timestamptz not null default now(),
  -- SEO
  seo_title       text,                                -- override de <title> (50-60 chars)
  seo_description text,                                -- override de meta description
  canonical_url   text,
  noindex         boolean not null default false,
  -- Engagement
  tempo_leitura_min integer,                           -- estimado a partir do tamanho
  views           integer not null default 0,
  -- Relacionamentos
  tag_principal_id uuid references blog_tags(id),
  -- Audit
  criado_em       timestamptz not null default now()
);

create index if not exists idx_blog_posts_slug on blog_posts(slug);
create index if not exists idx_blog_posts_status on blog_posts(status);
create index if not exists idx_blog_posts_publicado on blog_posts(publicado_em desc);
create index if not exists idx_blog_posts_agendado on blog_posts(agendado_para) where status = 'agendado';

-- m:n posts × tags
create table if not exists blog_posts_tags (
  post_id uuid not null references blog_posts(id) on delete cascade,
  tag_id  uuid not null references blog_tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

create index if not exists idx_blog_posts_tags_tag on blog_posts_tags(tag_id);

-- ============================================================
-- TRIGGER: atualizado_em
-- ============================================================
drop trigger if exists blog_posts_updated_at on blog_posts;
create trigger blog_posts_updated_at before update on blog_posts
  for each row execute function update_updated_at();

-- ============================================================
-- FUNÇÃO: marca posts agendados como publicados quando chega a hora
-- (chamada periodicamente pelo cron / pelo script semanal)
-- ============================================================
create or replace function publicar_posts_agendados() returns integer
language plpgsql security definer as $$
declare
  v_count integer;
begin
  with promovidos as (
    update blog_posts
    set status = 'publicado',
        publicado_em = coalesce(publicado_em, now()),
        agendado_para = null
    where status = 'agendado'
      and agendado_para is not null
      and agendado_para <= now()
    returning id
  )
  select count(*) into v_count from promovidos;
  return v_count;
end;
$$;

-- ============================================================
-- RLS — leitura pública dos publicados, admin gerencia
-- ============================================================
alter table blog_posts        enable row level security;
alter table blog_tags         enable row level security;
alter table blog_posts_tags   enable row level security;

drop policy if exists "blog_posts_publicos"   on blog_posts;
drop policy if exists "blog_posts_gestao"     on blog_posts;
drop policy if exists "blog_tags_publicas"    on blog_tags;
drop policy if exists "blog_tags_gestao"      on blog_tags;
drop policy if exists "blog_posts_tags_pub"   on blog_posts_tags;
drop policy if exists "blog_posts_tags_gestao" on blog_posts_tags;

-- Anon e authenticated leem posts publicados
create policy "blog_posts_publicos"
  on blog_posts for select
  to anon, authenticated
  using (status = 'publicado' and not noindex)
  with check (true);

-- Superadmin gerencia tudo
create policy "blog_posts_gestao"
  on blog_posts for all
  to authenticated
  using (auth_role() = 'superadmin');

-- Tags: leitura pública
create policy "blog_tags_publicas"
  on blog_tags for select
  to anon, authenticated
  using (true);

create policy "blog_tags_gestao"
  on blog_tags for all
  to authenticated
  using (auth_role() = 'superadmin');

create policy "blog_posts_tags_pub"
  on blog_posts_tags for select
  to anon, authenticated
  using (true);

create policy "blog_posts_tags_gestao"
  on blog_posts_tags for all
  to authenticated
  using (auth_role() = 'superadmin');

-- ============================================================
-- RPC: incremento de views (chamada do servidor anon ao ler o post)
-- ============================================================
create or replace function increment_post_views(p_slug text) returns void
language sql security definer as $$
  update blog_posts set views = views + 1 where slug = p_slug;
$$;

grant execute on function increment_post_views(text) to anon, authenticated;

-- ============================================================
-- TAGS PADRÃO
-- ============================================================
insert into blog_tags (slug, nome, descricao) values
  ('gestao-condominial', 'Gestão Condominial', 'Boas práticas para administrar um condomínio'),
  ('financeiro', 'Financeiro', 'Orçamento, inadimplência e cobranças'),
  ('legislacao', 'Legislação', 'Leis, normas e decisões judiciais'),
  ('manutencao', 'Manutenção', 'Preventiva, corretiva e laudos técnicos'),
  ('seguranca', 'Segurança', 'Portaria, controle de acesso e LGPD'),
  ('convivio', 'Convívio', 'Pets, ruído, áreas comuns e relações entre vizinhos'),
  ('tecnologia', 'Tecnologia', 'Apps, automação e digitalização')
on conflict (slug) do nothing;
