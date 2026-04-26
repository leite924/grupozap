-- CondoOS — Migration 006
-- Features competitivas: assembleias com votação, pets, veículos, enquetes,
-- achados & perdidos, manutenção preventiva.
-- Idempotente.

-- ============================================================
-- ENUMS
-- ============================================================
do $$ begin
  create type status_assembleia as enum ('agendada', 'em_andamento', 'encerrada', 'cancelada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type modalidade_assembleia as enum ('presencial', 'virtual', 'hibrida');
exception when duplicate_object then null; end $$;

do $$ begin
  create type especie_pet as enum ('cao', 'gato', 'ave', 'roedor', 'reptil', 'peixe', 'outro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type porte_pet as enum ('mini', 'pequeno', 'medio', 'grande', 'gigante');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tipo_veiculo as enum ('carro', 'moto', 'bicicleta', 'caminhao', 'patinete', 'outro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_enquete as enum ('rascunho', 'aberta', 'encerrada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_achado as enum ('encontrado', 'devolvido', 'descartado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type frequencia_manutencao as enum ('diaria', 'semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_manutencao as enum ('agendada', 'em_andamento', 'concluida', 'atrasada', 'cancelada');
exception when duplicate_object then null; end $$;

-- ============================================================
-- ASSEMBLEIAS
-- ============================================================
create table if not exists assembleias (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  titulo          text not null,
  descricao       text,
  pauta           text,
  modalidade      modalidade_assembleia not null default 'presencial',
  link_video      text,
  local           text,
  data_inicio     timestamptz not null,
  data_fim        timestamptz,
  quorum_minimo   integer not null default 1,                  -- nº mínimo de presentes
  status          status_assembleia not null default 'agendada',
  ata_url         text,
  edital_url      text,
  criado_por      uuid not null references perfis(id),
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_assembleias_condo on assembleias(condominio_id);
create index if not exists idx_assembleias_status on assembleias(status);
create index if not exists idx_assembleias_data on assembleias(data_inicio desc);

drop trigger if exists assembleias_updated_at on assembleias;
create trigger assembleias_updated_at before update on assembleias
  for each row execute function update_updated_at();

-- Pautas de votação (uma assembleia pode ter várias deliberações)
create table if not exists pautas_assembleia (
  id              uuid primary key default gen_random_uuid(),
  assembleia_id   uuid not null references assembleias(id) on delete cascade,
  ordem           integer not null default 0,
  titulo          text not null,
  descricao       text,
  permite_abstencao boolean not null default true,
  exige_maioria   text not null default 'simples', -- 'simples', 'absoluta', '2_3', '3_4'
  encerrada       boolean not null default false,
  encerrada_em    timestamptz,
  criado_em       timestamptz not null default now()
);

create index if not exists idx_pautas_assembleia on pautas_assembleia(assembleia_id);

-- Opções de cada pauta (sim/não/abstenção, ou múltiplas opções customizadas)
create table if not exists opcoes_pauta (
  id              uuid primary key default gen_random_uuid(),
  pauta_id        uuid not null references pautas_assembleia(id) on delete cascade,
  ordem           integer not null default 0,
  texto           text not null
);

create index if not exists idx_opcoes_pauta on opcoes_pauta(pauta_id);

-- Presença na assembleia (registro de check-in)
create table if not exists presencas_assembleia (
  assembleia_id   uuid not null references assembleias(id) on delete cascade,
  perfil_id       uuid not null references perfis(id) on delete cascade,
  unidade_id      uuid references unidades(id),
  presenca_em     timestamptz not null default now(),
  procuracao_para uuid references perfis(id),  -- se outro morador o representa
  primary key (assembleia_id, perfil_id)
);

-- Votos
create table if not exists votos_assembleia (
  id              uuid primary key default gen_random_uuid(),
  pauta_id        uuid not null references pautas_assembleia(id) on delete cascade,
  perfil_id       uuid not null references perfis(id) on delete cascade,
  unidade_id      uuid references unidades(id),
  opcao_id        uuid references opcoes_pauta(id),
  abstencao       boolean not null default false,
  ip              text,
  votado_em       timestamptz not null default now(),
  unique (pauta_id, perfil_id)
);

create index if not exists idx_votos_pauta on votos_assembleia(pauta_id);
create index if not exists idx_votos_perfil on votos_assembleia(perfil_id);

-- ============================================================
-- PETS
-- ============================================================
create table if not exists pets (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  unidade_id      uuid not null references unidades(id) on delete cascade,
  morador_id      uuid not null references perfis(id) on delete cascade,
  nome            text not null,
  especie         especie_pet not null,
  raca            text,
  porte           porte_pet,
  cor             text,
  data_nascimento date,
  peso_kg         numeric(5,2),
  vacina_antirrabica_em date,
  vacina_v8_v10_em date,
  vermifugacao_em date,
  observacoes     text,
  foto_url        text,
  microchip       text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_pets_condo on pets(condominio_id);
create index if not exists idx_pets_unidade on pets(unidade_id);
create index if not exists idx_pets_morador on pets(morador_id);

drop trigger if exists pets_updated_at on pets;
create trigger pets_updated_at before update on pets
  for each row execute function update_updated_at();

-- ============================================================
-- VEÍCULOS
-- ============================================================
create table if not exists veiculos (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  unidade_id      uuid not null references unidades(id) on delete cascade,
  morador_id      uuid not null references perfis(id) on delete cascade,
  tipo            tipo_veiculo not null default 'carro',
  marca           text,
  modelo          text,
  cor             text,
  placa           text,
  ano             integer,
  vaga            text,                                 -- número da vaga
  tag_acesso      text,                                 -- ID da tag/sticker
  observacoes     text,
  foto_url        text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_veiculos_condo on veiculos(condominio_id);
create index if not exists idx_veiculos_unidade on veiculos(unidade_id);
create index if not exists idx_veiculos_morador on veiculos(morador_id);
create index if not exists idx_veiculos_placa on veiculos(placa);

drop trigger if exists veiculos_updated_at on veiculos;
create trigger veiculos_updated_at before update on veiculos
  for each row execute function update_updated_at();

-- ============================================================
-- ENQUETES
-- ============================================================
create table if not exists enquetes (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  titulo          text not null,
  pergunta        text not null,
  descricao       text,
  status          status_enquete not null default 'rascunho',
  multipla_escolha boolean not null default false,
  anonima         boolean not null default false,
  publica_resultado boolean not null default true,        -- mostra resultado em tempo real
  inicia_em       timestamptz not null default now(),
  encerra_em      timestamptz,
  criada_por      uuid not null references perfis(id),
  criado_em       timestamptz not null default now()
);

create index if not exists idx_enquetes_condo on enquetes(condominio_id);
create index if not exists idx_enquetes_status on enquetes(status);

create table if not exists opcoes_enquete (
  id              uuid primary key default gen_random_uuid(),
  enquete_id      uuid not null references enquetes(id) on delete cascade,
  ordem           integer not null default 0,
  texto           text not null
);

create index if not exists idx_opcoes_enquete on opcoes_enquete(enquete_id);

create table if not exists votos_enquete (
  id              uuid primary key default gen_random_uuid(),
  enquete_id      uuid not null references enquetes(id) on delete cascade,
  opcao_id        uuid not null references opcoes_enquete(id) on delete cascade,
  perfil_id       uuid not null references perfis(id) on delete cascade,
  votado_em       timestamptz not null default now(),
  unique (enquete_id, opcao_id, perfil_id)
);

create index if not exists idx_votos_enquete on votos_enquete(enquete_id);
create index if not exists idx_votos_enquete_perfil on votos_enquete(perfil_id);

-- ============================================================
-- ACHADOS & PERDIDOS
-- ============================================================
create table if not exists achados_perdidos (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  titulo          text not null,
  descricao       text,
  local_encontro  text,
  encontrado_em   timestamptz not null default now(),
  registrado_por  uuid not null references perfis(id),    -- porteiro/zelador/morador
  status          status_achado not null default 'encontrado',
  devolvido_em    timestamptz,
  devolvido_para  uuid references perfis(id),
  foto_url        text,
  observacoes     text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_achados_condo on achados_perdidos(condominio_id);
create index if not exists idx_achados_status on achados_perdidos(status);

drop trigger if exists achados_updated_at on achados_perdidos;
create trigger achados_updated_at before update on achados_perdidos
  for each row execute function update_updated_at();

-- ============================================================
-- MANUTENÇÃO PREVENTIVA
-- ============================================================
create table if not exists manutencoes_preventivas (
  id                  uuid primary key default gen_random_uuid(),
  condominio_id       uuid not null references condominios(id) on delete cascade,
  titulo              text not null,
  descricao           text,
  area                text,                                  -- elevador, gerador, etc.
  responsavel_id      uuid references perfis(id),            -- funcionário ou prestador
  prestador_id        uuid references prestadores(id),
  frequencia          frequencia_manutencao not null,
  proxima_em          date not null,
  ultima_em           date,
  custo_estimado      numeric(10,2),
  ativo               boolean not null default true,
  criado_por          uuid not null references perfis(id),
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index if not exists idx_manut_condo on manutencoes_preventivas(condominio_id);
create index if not exists idx_manut_proxima on manutencoes_preventivas(proxima_em);

drop trigger if exists manut_updated_at on manutencoes_preventivas;
create trigger manut_updated_at before update on manutencoes_preventivas
  for each row execute function update_updated_at();

-- Histórico de execuções de manutenção
create table if not exists registros_manutencao (
  id                  uuid primary key default gen_random_uuid(),
  manutencao_id       uuid not null references manutencoes_preventivas(id) on delete cascade,
  executado_em        timestamptz not null default now(),
  executado_por       uuid references perfis(id),
  prestador_id        uuid references prestadores(id),
  status              status_manutencao not null default 'concluida',
  custo_real          numeric(10,2),
  observacoes         text,
  laudo_url           text,
  fotos               text[] not null default '{}',
  criado_em           timestamptz not null default now()
);

create index if not exists idx_registros_manut_manutencao on registros_manutencao(manutencao_id);
create index if not exists idx_registros_manut_executado on registros_manutencao(executado_em desc);
