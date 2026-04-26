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
