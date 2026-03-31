-- ============================================================
-- CondoOS — Setup Completo
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique Run
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Enums
create type role_type as enum ('sindico', 'porteiro', 'morador', 'prestador', 'admin', 'superadmin');
create type plano_type as enum ('essencial', 'pro', 'enterprise');
create type status_chamado as enum ('aberto', 'em_andamento', 'resolvido', 'cancelado');
create type prioridade_chamado as enum ('baixa', 'media', 'alta', 'urgente');
create type categoria_chamado as enum ('eletrico', 'hidraulico', 'estrutural', 'limpeza', 'seguranca', 'outros');
create type status_reserva as enum ('pendente', 'confirmada', 'cancelada');
create type status_cobranca as enum ('pendente', 'pago', 'vencido', 'cancelado');
create type status_encomenda as enum ('aguardando', 'retirada');
create type tipo_unidade as enum ('residencial', 'comercial');
create type status_proposta as enum ('pendente', 'aceita', 'recusada');

-- ============================================================
-- TABELAS
-- ============================================================

create table condominios (
  id              uuid primary key default gen_random_uuid(),
  nome            text not null,
  cnpj            text,
  plano           plano_type not null default 'essencial',
  slug            text not null unique,
  configuracoes   jsonb not null default '{}',
  endereco        text,
  cidade          text,
  estado          char(2),
  cep             text,
  logo_url        text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
create index idx_condominios_slug on condominios(slug);
create index idx_condominios_ativo on condominios(ativo);

create table perfis (
  id              uuid primary key references auth.users(id) on delete cascade,
  condominio_id   uuid not null references condominios(id) on delete cascade,
  role            role_type not null,
  nome            text not null,
  email           text,
  telefone        text,
  cpf             text,
  avatar_url      text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
create index idx_perfis_condominio on perfis(condominio_id);
create index idx_perfis_role on perfis(role);
create index idx_perfis_ativo on perfis(ativo);

create table unidades (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  bloco           text,
  numero          text not null,
  tipo            tipo_unidade not null default 'residencial',
  proprietario_id uuid references perfis(id),
  morador_id      uuid references perfis(id),
  inadimplente    boolean not null default false,
  metragem        numeric(8,2),
  criado_em       timestamptz not null default now()
);
create index idx_unidades_condominio on unidades(condominio_id);
create index idx_unidades_morador on unidades(morador_id);
create unique index idx_unidades_bloco_numero on unidades(condominio_id, bloco, numero);

create table areas_comuns (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  nome            text not null,
  descricao       text,
  capacidade      integer,
  horario_inicio  time not null default '08:00',
  horario_fim     time not null default '22:00',
  dias_permitidos integer[] not null default '{1,2,3,4,5,6,0}',
  valor_taxa      numeric(10,2) not null default 0,
  ativo           boolean not null default true,
  foto_url        text,
  criado_em       timestamptz not null default now()
);
create index idx_areas_condominio on areas_comuns(condominio_id);

create table chamados (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  solicitante_id  uuid not null references perfis(id),
  prestador_id    uuid references perfis(id),
  titulo          text not null,
  descricao       text not null,
  categoria       categoria_chamado not null,
  status          status_chamado not null default 'aberto',
  prioridade      prioridade_chamado not null default 'media',
  fotos           text[] not null default '{}',
  local           text,
  observacoes     text,
  resolvido_em    timestamptz,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
create index idx_chamados_condominio on chamados(condominio_id);
create index idx_chamados_status on chamados(status);
create index idx_chamados_solicitante on chamados(solicitante_id);
create index idx_chamados_prestador on chamados(prestador_id);
create index idx_chamados_prioridade on chamados(prioridade);

create table reservas (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  area_id         uuid not null references areas_comuns(id),
  morador_id      uuid not null references perfis(id),
  unidade_id      uuid not null references unidades(id),
  data_inicio     timestamptz not null,
  data_fim        timestamptz not null,
  status          status_reserva not null default 'pendente',
  observacoes     text,
  aprovado_por    uuid references perfis(id),
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),
  constraint reservas_periodo_check check (data_fim > data_inicio)
);
create index idx_reservas_condominio on reservas(condominio_id);
create index idx_reservas_area on reservas(area_id);
create index idx_reservas_morador on reservas(morador_id);
create index idx_reservas_data on reservas(data_inicio);

create table acessos (
  id                uuid primary key default gen_random_uuid(),
  condominio_id     uuid not null references condominios(id) on delete cascade,
  visitante_nome    text not null,
  visitante_doc     text,
  visitante_foto    text,
  unidade_destino   uuid not null references unidades(id),
  porteiro_id       uuid references perfis(id),
  entrada_em        timestamptz not null default now(),
  saida_em          timestamptz,
  qr_token          text,
  motivo            text,
  veiculo_placa     text,
  criado_em         timestamptz not null default now()
);
create index idx_acessos_condominio on acessos(condominio_id);
create index idx_acessos_entrada on acessos(entrada_em);
create index idx_acessos_unidade on acessos(unidade_destino);

create table cobrancas (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  unidade_id      uuid not null references unidades(id),
  descricao       text not null,
  valor           numeric(10,2) not null,
  vencimento      date not null,
  status          status_cobranca not null default 'pendente',
  asaas_id        text,
  boleto_url      text,
  pix_copia_cola  text,
  pago_em         timestamptz,
  competencia     text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
create index idx_cobrancas_condominio on cobrancas(condominio_id);
create index idx_cobrancas_unidade on cobrancas(unidade_id);
create index idx_cobrancas_status on cobrancas(status);
create index idx_cobrancas_vencimento on cobrancas(vencimento);

create table comunicados (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  autor_id        uuid not null references perfis(id),
  titulo          text not null,
  conteudo        text not null,
  urgente         boolean not null default false,
  destinatarios   jsonb not null default '{"tipo": "todos"}',
  publicado_em    timestamptz,
  criado_em       timestamptz not null default now()
);
create index idx_comunicados_condominio on comunicados(condominio_id);
create index idx_comunicados_criado on comunicados(criado_em desc);

create table encomendas (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  unidade_id      uuid not null references unidades(id),
  porteiro_id     uuid references perfis(id),
  remetente       text not null,
  descricao       text,
  foto_url        text,
  recebida_em     timestamptz not null default now(),
  retirada_em     timestamptz,
  retirado_por    text,
  status          status_encomenda not null default 'aguardando',
  criado_em       timestamptz not null default now()
);
create index idx_encomendas_condominio on encomendas(condominio_id);
create index idx_encomendas_unidade on encomendas(unidade_id);
create index idx_encomendas_status on encomendas(status);

create table visitantes_pre_autorizados (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  unidade_id      uuid not null references unidades(id),
  morador_id      uuid not null references perfis(id),
  visitante_nome  text not null,
  visitante_doc   text,
  data_validade   date,
  recorrente      boolean not null default false,
  qr_token        text not null unique default gen_random_uuid()::text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now()
);
create index idx_visitantes_morador on visitantes_pre_autorizados(morador_id);
create index idx_visitantes_qr on visitantes_pre_autorizados(qr_token);

create table documentos (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  titulo          text not null,
  descricao       text,
  categoria       text not null default 'geral',
  arquivo_url     text not null,
  arquivo_nome    text not null,
  tamanho_bytes   bigint,
  uploader_id     uuid not null references perfis(id),
  publico         boolean not null default true,
  criado_em       timestamptz not null default now()
);
create index idx_documentos_condominio on documentos(condominio_id);
create index idx_documentos_categoria on documentos(categoria);

create table prestadores (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null unique references perfis(id) on delete cascade,
  cnpj            text,
  razao_social    text not null,
  especialidades  text[] not null default '{}',
  avaliacao_media numeric(3,2),
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now()
);
create index idx_prestadores_user on prestadores(user_id);

create table propostas (
  id              uuid primary key default gen_random_uuid(),
  chamado_id      uuid not null references chamados(id) on delete cascade,
  prestador_id    uuid not null references prestadores(id),
  descricao       text not null,
  valor           numeric(10,2) not null,
  prazo_dias      integer not null,
  status          status_proposta not null default 'pendente',
  criado_em       timestamptz not null default now()
);
create index idx_propostas_chamado on propostas(chamado_id);
create index idx_propostas_prestador on propostas(prestador_id);

create table logs_auditoria (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid references condominios(id),
  user_id         uuid,
  acao            text not null,
  tabela          text,
  registro_id     text,
  dados_antes     jsonb,
  dados_depois    jsonb,
  ip              text,
  criado_em       timestamptz not null default now()
);
create index idx_logs_condominio on logs_auditoria(condominio_id);
create index idx_logs_user on logs_auditoria(user_id);
create index idx_logs_criado on logs_auditoria(criado_em desc);

-- ============================================================
-- TRIGGERS updated_at
-- ============================================================

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

create trigger condominios_updated_at before update on condominios for each row execute function update_updated_at();
create trigger perfis_updated_at before update on perfis for each row execute function update_updated_at();
create trigger chamados_updated_at before update on chamados for each row execute function update_updated_at();
create trigger reservas_updated_at before update on reservas for each row execute function update_updated_at();
create trigger cobrancas_updated_at before update on cobrancas for each row execute function update_updated_at();

-- ============================================================
-- RLS — Row Level Security
-- ============================================================

alter table condominios enable row level security;
alter table perfis enable row level security;
alter table unidades enable row level security;
alter table areas_comuns enable row level security;
alter table chamados enable row level security;
alter table reservas enable row level security;
alter table acessos enable row level security;
alter table cobrancas enable row level security;
alter table comunicados enable row level security;
alter table encomendas enable row level security;
alter table visitantes_pre_autorizados enable row level security;
alter table documentos enable row level security;
alter table prestadores enable row level security;
alter table propostas enable row level security;
alter table logs_auditoria enable row level security;

-- Helper functions
create or replace function auth_role() returns text language sql stable as $$
  select coalesce(auth.jwt() ->> 'role', (auth.jwt() -> 'user_metadata' ->> 'role'))
$$;

create or replace function auth_condominio_id() returns uuid language sql stable as $$
  select coalesce(
    (auth.jwt() ->> 'condominio_id'),
    (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
  )::uuid
$$;

-- CONDOMINIOS
create policy "superadmin_all_condominios" on condominios for all using (auth_role() = 'superadmin');
create policy "admin_select_condominios" on condominios for select using (auth_role() = 'admin');
create policy "members_select_condominio" on condominios for select using (auth_role() in ('sindico', 'porteiro', 'morador', 'prestador') and id = auth_condominio_id());
create policy "sindico_update_condominio" on condominios for update using (auth_role() = 'sindico' and id = auth_condominio_id());

-- PERFIS
create policy "superadmin_all_perfis" on perfis for all using (auth_role() = 'superadmin');
create policy "sindico_all_perfis_condo" on perfis for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "admin_select_all_perfis" on perfis for select using (auth_role() = 'admin');
create policy "porteiro_select_perfis_condo" on perfis for select using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_select_own_perfil" on perfis for select using (auth_role() = 'morador' and id = auth.uid());
create policy "morador_update_own_perfil" on perfis for update using (auth_role() = 'morador' and id = auth.uid());
create policy "prestador_select_own_perfil" on perfis for select using (auth_role() = 'prestador' and id = auth.uid());

-- UNIDADES
create policy "superadmin_all_unidades" on unidades for all using (auth_role() = 'superadmin');
create policy "sindico_all_unidades_condo" on unidades for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "admin_select_all_unidades" on unidades for select using (auth_role() = 'admin');
create policy "porteiro_select_unidades_condo" on unidades for select using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_select_own_unidade" on unidades for select using (auth_role() = 'morador' and morador_id = auth.uid());

-- CHAMADOS
create policy "superadmin_all_chamados" on chamados for all using (auth_role() = 'superadmin');
create policy "sindico_all_chamados_condo" on chamados for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "admin_select_all_chamados" on chamados for select using (auth_role() = 'admin');
create policy "porteiro_insert_chamados" on chamados for insert with check (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "porteiro_select_chamados_condo" on chamados for select using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_insert_chamado" on chamados for insert with check (auth_role() = 'morador' and solicitante_id = auth.uid() and condominio_id = auth_condominio_id());
create policy "morador_select_own_chamados" on chamados for select using (auth_role() = 'morador' and solicitante_id = auth.uid());
create policy "prestador_select_assigned_chamados" on chamados for select using (auth_role() = 'prestador' and prestador_id = auth.uid());
create policy "prestador_update_assigned_chamados" on chamados for update using (auth_role() = 'prestador' and prestador_id = auth.uid());

-- RESERVAS
create policy "superadmin_all_reservas" on reservas for all using (auth_role() = 'superadmin');
create policy "sindico_all_reservas_condo" on reservas for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "admin_select_all_reservas" on reservas for select using (auth_role() = 'admin');
create policy "porteiro_select_reservas_condo" on reservas for select using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_insert_reserva" on reservas for insert with check (auth_role() = 'morador' and morador_id = auth.uid() and condominio_id = auth_condominio_id());
create policy "morador_select_own_reservas" on reservas for select using (auth_role() = 'morador' and morador_id = auth.uid());

-- ACESSOS
create policy "superadmin_all_acessos" on acessos for all using (auth_role() = 'superadmin');
create policy "sindico_select_acessos" on acessos for select using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "sindico_update_acessos" on acessos for update using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "porteiro_all_acessos_condo" on acessos for all using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_select_own_acessos" on acessos for select using (auth_role() = 'morador' and unidade_destino in (select id from unidades where morador_id = auth.uid()));

-- COBRANCAS
create policy "superadmin_all_cobrancas" on cobrancas for all using (auth_role() = 'superadmin');
create policy "sindico_all_cobrancas_condo" on cobrancas for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "admin_select_all_cobrancas" on cobrancas for select using (auth_role() = 'admin');
create policy "morador_select_own_cobrancas" on cobrancas for select using (auth_role() = 'morador' and unidade_id in (select id from unidades where morador_id = auth.uid()));

-- COMUNICADOS
create policy "superadmin_all_comunicados" on comunicados for all using (auth_role() = 'superadmin');
create policy "sindico_all_comunicados_condo" on comunicados for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "members_select_comunicados_condo" on comunicados for select using (auth_role() in ('porteiro', 'morador') and condominio_id = auth_condominio_id());

-- ENCOMENDAS
create policy "superadmin_all_encomendas" on encomendas for all using (auth_role() = 'superadmin');
create policy "sindico_select_encomendas" on encomendas for select using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "porteiro_all_encomendas_condo" on encomendas for all using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "morador_select_own_encomendas" on encomendas for select using (auth_role() = 'morador' and unidade_id in (select id from unidades where morador_id = auth.uid()));

-- VISITANTES PRÉ-AUTORIZADOS
create policy "morador_all_own_visitantes" on visitantes_pre_autorizados for all using (auth_role() = 'morador' and morador_id = auth.uid());
create policy "porteiro_select_visitantes_condo" on visitantes_pre_autorizados for select using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());
create policy "sindico_select_visitantes_condo" on visitantes_pre_autorizados for select using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

-- DOCUMENTOS
create policy "sindico_all_documentos_condo" on documentos for all using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
create policy "members_select_public_docs" on documentos for select using (auth_role() in ('morador', 'porteiro') and condominio_id = auth_condominio_id() and publico = true);

-- PRESTADORES
create policy "superadmin_all_prestadores" on prestadores for all using (auth_role() = 'superadmin');
create policy "sindico_select_prestadores" on prestadores for select using (auth_role() = 'sindico');
create policy "prestador_select_own" on prestadores for select using (auth_role() = 'prestador' and user_id = auth.uid());
create policy "prestador_update_own" on prestadores for update using (auth_role() = 'prestador' and user_id = auth.uid());

-- PROPOSTAS
create policy "prestador_all_own_propostas" on propostas for all using (auth_role() = 'prestador' and prestador_id = auth.uid());
create policy "sindico_all_propostas_condo" on propostas for all using (auth_role() = 'sindico' and chamado_id in (select id from chamados where condominio_id = auth_condominio_id()));

-- LOGS AUDITORIA
create policy "superadmin_all_logs" on logs_auditoria for all using (auth_role() = 'superadmin');
create policy "sindico_insert_logs" on logs_auditoria for insert with check (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
