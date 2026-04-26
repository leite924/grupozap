-- CondoOS — Migration 003
-- Ponto eletrônico (Portaria MTP nº 671/2021 — REP-P)
-- Funcionários do condomínio (porteiros, zeladores, faxineiros, jardineiros etc.)
-- e registro de ponto por programa com foto + geolocalização.

-- ============================================================
-- ENUMS
-- ============================================================
create type cargo_funcionario as enum (
  'porteiro',
  'zelador',
  'faxineiro',
  'jardineiro',
  'manutencao',
  'sindico_profissional',
  'administrativo',
  'seguranca',
  'outros'
);

create type regime_jornada as enum (
  '12x36',
  '6x1',
  '5x2',
  '8h_dia',
  '6h_dia',
  '44h_semana',
  'escala_livre'
);

create type tipo_marcacao as enum (
  'entrada',
  'saida_intervalo',
  'volta_intervalo',
  'saida'
);

create type origem_marcacao as enum (
  'rep_p_app',     -- registrado pelo app móvel/web (REP-P)
  'manual_ajuste'  -- ajuste manual feito por admin/síndico (auditado)
);

-- ============================================================
-- FUNCIONARIOS
-- Pessoas com vínculo trabalhista / contrato com o condomínio.
-- Pode ou não ter user_id (perfil de login) — porteiros têm; um faxineiro
-- terceirizado pode não ter login mas baterá ponto via tablet da portaria.
-- ============================================================
create table funcionarios (
  id                  uuid primary key default gen_random_uuid(),
  condominio_id       uuid not null references condominios(id) on delete cascade,
  perfil_id           uuid references perfis(id) on delete set null,
  nome                text not null,
  cpf                 text not null,
  pis_pasep           text,                       -- PIS/PASEP/NIT — exigido pelo MTE
  rg                  text,
  data_nascimento     date,
  cargo               cargo_funcionario not null,
  cargo_descricao     text,                       -- detalhe livre quando cargo = 'outros'
  matricula           text,                       -- matrícula interna do condomínio
  ctps                text,                       -- número da carteira de trabalho
  data_admissao       date not null,
  data_demissao       date,
  salario_base        numeric(10,2),
  regime              regime_jornada not null default '44h_semana',
  carga_horaria_sem   numeric(4,1) not null default 44, -- horas semanais
  jornada_inicio      time,                       -- horário previsto de entrada
  jornada_fim         time,                       -- horário previsto de saída
  intervalo_minutos   integer not null default 60, -- intervalo intra-jornada
  telefone            text,
  email               text,
  endereco            text,
  contato_emergencia  text,
  foto_cadastro_url   text,                       -- selfie biométrica do cadastro (referência p/ ponto)
  observacoes         text,
  ativo               boolean not null default true,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now(),
  constraint funcionarios_cpf_condo_uk unique (condominio_id, cpf)
);

create index idx_funcionarios_condo on funcionarios(condominio_id);
create index idx_funcionarios_perfil on funcionarios(perfil_id);
create index idx_funcionarios_ativo on funcionarios(ativo);
create index idx_funcionarios_cargo on funcionarios(cargo);

create trigger funcionarios_updated_at
  before update on funcionarios
  for each row execute function update_updated_at();

-- ============================================================
-- CONFIGURACOES DE PONTO POR CONDOMINIO
-- Local de referência (lat/lng do edifício) e raio aceitável.
-- ============================================================
create table ponto_configuracoes (
  condominio_id       uuid primary key references condominios(id) on delete cascade,
  latitude            numeric(10,7) not null,
  longitude           numeric(10,7) not null,
  raio_metros         integer not null default 150,    -- tolerância do geofence
  exigir_foto         boolean not null default true,
  exigir_localizacao  boolean not null default true,
  fuso_horario        text not null default 'America/Sao_Paulo',
  cnpj_empregador     text,                            -- CNPJ usado no AFD/AEJ
  razao_social        text,
  inscricao_cei_caepf text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create trigger ponto_config_updated_at
  before update on ponto_configuracoes
  for each row execute function update_updated_at();

-- ============================================================
-- REGISTROS DE PONTO (REP-P)
-- Conforme Portaria MTP 671/2021:
--  - NSR: Número Sequencial de Registro (inviolável, contínuo)
--  - Hash do registro (SHA-256) para verificação de integridade
--  - Comprovante eletrônico entregue ao trabalhador (pdf/numero)
--  - Foto + geolocalização para validação biométrica e geofence
--  - Marcações são imutáveis: ajustes geram NOVO registro vinculado
-- ============================================================
create sequence registros_ponto_nsr_seq;

create table registros_ponto (
  id                   uuid primary key default gen_random_uuid(),
  nsr                  bigint not null default nextval('registros_ponto_nsr_seq'),
  condominio_id        uuid not null references condominios(id) on delete cascade,
  funcionario_id       uuid not null references funcionarios(id) on delete restrict,
  cpf                  text not null,                       -- snapshot — não muda mesmo se funcionario for editado
  pis_pasep            text,                                -- snapshot
  nome                 text not null,                       -- snapshot
  cargo                cargo_funcionario not null,          -- snapshot
  tipo                 tipo_marcacao not null,
  origem               origem_marcacao not null default 'rep_p_app',
  marcado_em           timestamptz not null default now(),  -- timestamp do registro (UTC armazenado)
  fuso_horario         text not null default 'America/Sao_Paulo',
  -- Geolocalização (Portaria 671 — REP-P opcional, exigida pela política do condomínio)
  latitude             numeric(10,7),
  longitude            numeric(10,7),
  precisao_metros      numeric(8,2),
  distancia_metros     numeric(8,2),                        -- calculado vs ponto_configuracoes
  dentro_geofence      boolean,
  -- Foto biométrica
  foto_url             text,
  foto_hash            text,                                -- sha-256 do arquivo, para integridade
  -- Dispositivo
  dispositivo_user_agent text,
  dispositivo_ip       text,
  -- Integridade (Portaria 671)
  hash_registro        text not null,                       -- sha-256(nsr|cpf|tipo|marcado_em|cnpj)
  comprovante_numero   text not null unique,                -- nº do comprovante entregue ao trabalhador
  -- Ajustes (registros 'manual_ajuste' apontam para o original)
  ajuste_de_id         uuid references registros_ponto(id),
  motivo_ajuste        text,
  ajuste_aprovado_por  uuid references perfis(id),
  -- Auditoria
  criado_por           uuid references perfis(id),         -- síndico/admin que registrou ajuste; null = próprio funcionário
  criado_em            timestamptz not null default now()
);

create unique index idx_registros_nsr on registros_ponto(condominio_id, nsr);
create index idx_registros_funcionario on registros_ponto(funcionario_id);
create index idx_registros_marcado_em on registros_ponto(marcado_em desc);
create index idx_registros_condo_data on registros_ponto(condominio_id, marcado_em desc);
create index idx_registros_tipo on registros_ponto(tipo);

-- ============================================================
-- VIEW: jornada diária consolidada
-- ============================================================
create or replace view registros_ponto_dia as
select
  r.condominio_id,
  r.funcionario_id,
  r.nome,
  r.cargo,
  (r.marcado_em at time zone r.fuso_horario)::date as data_local,
  min(r.marcado_em) filter (where r.tipo = 'entrada')         as entrada,
  min(r.marcado_em) filter (where r.tipo = 'saida_intervalo') as saida_intervalo,
  min(r.marcado_em) filter (where r.tipo = 'volta_intervalo') as volta_intervalo,
  max(r.marcado_em) filter (where r.tipo = 'saida')           as saida,
  count(*) as total_marcacoes
from registros_ponto r
where r.origem = 'rep_p_app' or r.ajuste_de_id is null
group by 1,2,3,4,5;

-- ============================================================
-- BUCKET DE STORAGE — fotos do ponto
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ponto-fotos',
  'ponto-fotos',
  false,
  5242880,                         -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'funcionarios-fotos',
  'funcionarios-fotos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;
