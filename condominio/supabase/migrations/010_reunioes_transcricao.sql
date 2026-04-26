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
