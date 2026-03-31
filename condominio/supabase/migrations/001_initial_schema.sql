-- CondoOS Initial Schema
-- Migration 001 — Base tables + enums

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
-- CONDOMINIOS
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

-- ============================================================
-- PERFIS (extends auth.users)
-- ============================================================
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

-- ============================================================
-- UNIDADES
-- ============================================================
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

-- ============================================================
-- AREAS COMUNS
-- ============================================================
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

-- ============================================================
-- CHAMADOS
-- ============================================================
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

-- ============================================================
-- RESERVAS
-- ============================================================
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

-- ============================================================
-- ACESSOS
-- ============================================================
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

-- ============================================================
-- COBRANCAS
-- ============================================================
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
  competencia     text, -- YYYY-MM
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index idx_cobrancas_condominio on cobrancas(condominio_id);
create index idx_cobrancas_unidade on cobrancas(unidade_id);
create index idx_cobrancas_status on cobrancas(status);
create index idx_cobrancas_vencimento on cobrancas(vencimento);

-- ============================================================
-- COMUNICADOS
-- ============================================================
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

-- ============================================================
-- ENCOMENDAS
-- ============================================================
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

-- ============================================================
-- VISITANTES PRÉ-AUTORIZADOS
-- ============================================================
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

-- ============================================================
-- DOCUMENTOS
-- ============================================================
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

-- ============================================================
-- PRESTADORES
-- ============================================================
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

-- ============================================================
-- PROPOSTAS
-- ============================================================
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

-- ============================================================
-- LOGS DE AUDITORIA
-- ============================================================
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
-- UPDATED_AT TRIGGER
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
