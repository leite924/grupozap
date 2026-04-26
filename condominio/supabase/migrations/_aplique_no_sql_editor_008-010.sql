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
-- CondoOS — Migration 009
-- Mural de classificados (morador <-> morador) + log de notificações WhatsApp.
-- Idempotente.

do $$ begin
  create type tipo_classificado as enum ('venda', 'aluguel', 'doacao', 'troca', 'servico', 'achados');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_classificado as enum ('ativo', 'pausado', 'finalizado');
exception when duplicate_object then null; end $$;

-- ============================================================
-- CLASSIFICADOS
-- ============================================================
create table if not exists classificados (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  morador_id      uuid not null references perfis(id) on delete cascade,
  tipo            tipo_classificado not null default 'venda',
  titulo          text not null,
  descricao       text not null,
  preco           numeric(10,2),
  fotos           text[] not null default '{}',
  contato_whatsapp text,
  status          status_classificado not null default 'ativo',
  visualizacoes   integer not null default 0,
  expira_em       timestamptz not null default (now() + interval '60 days'),
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_classificados_condo on classificados(condominio_id);
create index if not exists idx_classificados_morador on classificados(morador_id);
create index if not exists idx_classificados_status on classificados(status);
create index if not exists idx_classificados_expira on classificados(expira_em);

drop trigger if exists classificados_updated_at on classificados;
create trigger classificados_updated_at before update on classificados
  for each row execute function update_updated_at();

alter table classificados enable row level security;

drop policy if exists "leitura_classificados"   on classificados;
drop policy if exists "morador_gerencia_classif" on classificados;
drop policy if exists "gestao_classificados"    on classificados;

-- Moradores do condomínio veem ativos e (próprios) qualquer status
create policy "leitura_classificados"
  on classificados for select
  using (
    pode_ler_condominio(condominio_id)
    and (status = 'ativo' or morador_id = auth.uid())
    and (expira_em is null or expira_em > now() or morador_id = auth.uid())
  );

create policy "morador_gerencia_classif"
  on classificados for all
  using (auth_role() = 'morador' and morador_id = auth.uid())
  with check (auth_role() = 'morador' and morador_id = auth.uid());

create policy "gestao_classificados"
  on classificados for all
  using (pode_gerenciar_condominio(condominio_id));

-- ============================================================
-- LOG DE NOTIFICAÇÕES WHATSAPP
-- (apenas auditoria — envio é via API externa, registramos a tentativa)
-- ============================================================
do $$ begin
  create type canal_notificacao as enum ('whatsapp', 'sms', 'email', 'push');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_notificacao as enum ('enfileirado', 'enviado', 'entregue', 'lido', 'falhou');
exception when duplicate_object then null; end $$;

create table if not exists notificacoes_log (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  destinatario_id uuid references perfis(id) on delete set null,
  destinatario_telefone text,
  destinatario_email text,
  canal           canal_notificacao not null,
  template        text,                              -- ex.: 'cobranca_d3', 'cobranca_d1'
  assunto         text,
  conteudo        text not null,
  status          status_notificacao not null default 'enfileirado',
  provider_id     text,                              -- id retornado pelo provedor (Twilio, Z-API, etc.)
  erro            text,
  enviado_em      timestamptz,
  entregue_em     timestamptz,
  lido_em         timestamptz,
  metadata        jsonb,
  criado_em       timestamptz not null default now()
);

create index if not exists idx_notif_condo on notificacoes_log(condominio_id);
create index if not exists idx_notif_dest on notificacoes_log(destinatario_id);
create index if not exists idx_notif_canal on notificacoes_log(canal);
create index if not exists idx_notif_status on notificacoes_log(status);
create index if not exists idx_notif_criado on notificacoes_log(criado_em desc);

alter table notificacoes_log enable row level security;

drop policy if exists "gestao_notif_log" on notificacoes_log;
drop policy if exists "morador_le_proprio_notif" on notificacoes_log;

create policy "gestao_notif_log"
  on notificacoes_log for all
  using (pode_gerenciar_condominio(condominio_id));

create policy "morador_le_proprio_notif"
  on notificacoes_log for select
  using (destinatario_id = auth.uid());
-- CondoOS — Migration 010
-- Stack de reunião: Jitsi Meet (vídeo) + Whisper (transcrição) + LLM (resumo/ata).
-- Idempotente.

do $$ begin
  create type status_gravacao as enum (
    'aguardando',         -- gravação criada, sem upload
    'processando',        -- upload feito, transcrevendo/resumindo
    'transcrita',         -- transcrição pronta
    'concluida',          -- transcrição + resumo prontos
    'falhou'
  );
exception when duplicate_object then null; end $$;

-- ============================================================
-- GRAVAÇÕES DE REUNIÃO
-- Vinculadas opcionalmente a uma assembleia.
-- ============================================================
create table if not exists gravacoes_reuniao (
  id                  uuid primary key default gen_random_uuid(),
  condominio_id       uuid not null references condominios(id) on delete cascade,
  assembleia_id       uuid references assembleias(id) on delete set null,
  -- Sala Jitsi
  sala_jitsi          text not null unique default ('condoos-' || encode(gen_random_bytes(8), 'hex')),
  jitsi_domain        text not null default 'meet.jit.si',
  iniciada_por        uuid not null references perfis(id),
  iniciada_em         timestamptz not null default now(),
  encerrada_em        timestamptz,
  duracao_segundos    integer,
  participantes       jsonb not null default '[]',     -- array de { nome, perfil_id, ingresso, saida }
  -- Mídia
  audio_storage_path  text,                            -- caminho no bucket reunioes-audio
  video_storage_path  text,                            -- caminho no bucket reunioes-video
  audio_size_bytes    bigint,
  -- Transcrição (Whisper)
  transcricao_texto   text,
  transcricao_idioma  text default 'pt',
  transcricao_segmentos jsonb,                          -- segmentos com timestamps
  transcrito_em       timestamptz,
  -- Resumo / ata gerada por LLM
  resumo_md           text,
  ata_md              text,
  decisoes            jsonb,                            -- decisões tomadas extraídas pela IA
  acoes               jsonb,                            -- action items extraídos
  participantes_extraidos jsonb,                        -- nomes citados na reunião
  resumo_modelo       text,                             -- modelo usado (gpt-4o-mini, claude-haiku, etc.)
  resumo_em           timestamptz,
  -- Status
  status              status_gravacao not null default 'aguardando',
  erro                text,
  metadata            jsonb,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index if not exists idx_gravacoes_condo on gravacoes_reuniao(condominio_id);
create index if not exists idx_gravacoes_assembleia on gravacoes_reuniao(assembleia_id);
create index if not exists idx_gravacoes_status on gravacoes_reuniao(status);
create index if not exists idx_gravacoes_iniciada on gravacoes_reuniao(iniciada_em desc);

drop trigger if exists gravacoes_updated_at on gravacoes_reuniao;
create trigger gravacoes_updated_at before update on gravacoes_reuniao
  for each row execute function update_updated_at();

-- ============================================================
-- BUCKETS DE STORAGE
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('reunioes-audio', 'reunioes-audio', false, 524288000, array['audio/mpeg','audio/mp4','audio/wav','audio/webm','audio/ogg']),
  ('reunioes-video', 'reunioes-video', false, 2147483648, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;

-- ============================================================
-- RLS — gravacoes_reuniao
-- ============================================================
alter table gravacoes_reuniao enable row level security;

drop policy if exists "leitura_gravacoes" on gravacoes_reuniao;
drop policy if exists "gestao_gravacoes" on gravacoes_reuniao;

create policy "leitura_gravacoes"
  on gravacoes_reuniao for select
  using (pode_ler_condominio(condominio_id));

create policy "gestao_gravacoes"
  on gravacoes_reuniao for all
  using (pode_gerenciar_condominio(condominio_id));

-- Storage RLS — convenção: <condominio_id>/<gravacao_id>/<arquivo>
drop policy if exists "reunioes_audio_insert"     on storage.objects;
drop policy if exists "reunioes_audio_read"       on storage.objects;
drop policy if exists "reunioes_video_insert"     on storage.objects;
drop policy if exists "reunioes_video_read"       on storage.objects;

create policy "reunioes_audio_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'reunioes-audio'
    and pode_gerenciar_condominio(((storage.foldername(name))[1])::uuid)
  );

create policy "reunioes_audio_read"
  on storage.objects for select
  using (
    bucket_id = 'reunioes-audio'
    and pode_ler_condominio(((storage.foldername(name))[1])::uuid)
  );

create policy "reunioes_video_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'reunioes-video'
    and pode_gerenciar_condominio(((storage.foldername(name))[1])::uuid)
  );

create policy "reunioes_video_read"
  on storage.objects for select
  using (
    bucket_id = 'reunioes-video'
    and pode_ler_condominio(((storage.foldername(name))[1])::uuid)
  );
