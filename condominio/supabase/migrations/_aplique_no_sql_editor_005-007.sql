-- CondoOS — Migration 005
-- Admin multi-condomínio: 1 conta admin gerencia N condomínios via convites.
-- Idempotente.

-- ============================================================
-- TABELA DE VÍNCULO (n:n) — admin × condomínio
-- ============================================================
create table if not exists admin_condominios (
  admin_id          uuid not null references perfis(id) on delete cascade,
  condominio_id     uuid not null references condominios(id) on delete cascade,
  convidado_por     uuid references perfis(id),
  convite_aceito_em timestamptz,
  ativo             boolean not null default true,
  criado_em         timestamptz not null default now(),
  primary key (admin_id, condominio_id)
);

create index if not exists idx_admin_condo_admin on admin_condominios(admin_id);
create index if not exists idx_admin_condo_condominio on admin_condominios(condominio_id);
create index if not exists idx_admin_condo_ativo on admin_condominios(ativo);

-- ============================================================
-- CONVITES (síndico convida admin por e-mail)
-- ============================================================
create table if not exists convites_admin (
  id              uuid primary key default gen_random_uuid(),
  condominio_id   uuid not null references condominios(id) on delete cascade,
  email           text not null,
  token           text not null unique default encode(gen_random_bytes(24), 'hex'),
  convidado_por   uuid not null references perfis(id),
  mensagem        text,
  expira_em       timestamptz not null default (now() + interval '7 days'),
  aceito_em       timestamptz,
  aceito_por      uuid references perfis(id),
  cancelado_em    timestamptz,
  criado_em       timestamptz not null default now()
);

create index if not exists idx_convites_token on convites_admin(token);
create index if not exists idx_convites_email on convites_admin(email);
create index if not exists idx_convites_condominio on convites_admin(condominio_id);

-- ============================================================
-- FUNÇÕES HELPER
-- Para admin: condomínio ativo vem de app_metadata.active_condominio_id (modificável só por service role)
-- Para outros papéis: continua vindo de user_metadata.condominio_id
-- ============================================================

-- Reescreve auth_condominio_id() para considerar app_metadata.active_condominio_id (admin)
create or replace function auth_condominio_id() returns uuid language sql stable as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'active_condominio_id')::uuid,
    (auth.jwt() -> 'user_metadata' ->> 'condominio_id')::uuid
  )
$$;

-- Helper: admin tem vínculo ativo com o condomínio?
create or replace function auth_admin_tem_vinculo(p_condo uuid) returns boolean
language sql stable as $$
  select exists (
    select 1 from admin_condominios
    where admin_id = auth.uid()
      and condominio_id = p_condo
      and ativo
  )
$$;

-- ============================================================
-- RLS — admin_condominios
-- ============================================================
alter table admin_condominios enable row level security;

drop policy if exists "superadmin_all_admin_condo"  on admin_condominios;
drop policy if exists "admin_select_proprios"       on admin_condominios;
drop policy if exists "sindico_manage_admin_condo"  on admin_condominios;

create policy "superadmin_all_admin_condo"
  on admin_condominios for all
  using (auth_role() = 'superadmin');

-- Admin vê apenas os próprios vínculos
create policy "admin_select_proprios"
  on admin_condominios for select
  using (auth_role() = 'admin' and admin_id = auth.uid());

-- Síndico gerencia vínculos do próprio condomínio
create policy "sindico_manage_admin_condo"
  on admin_condominios for all
  using (
    auth_role() = 'sindico'
    and condominio_id = (
      select condominio_id from perfis where id = auth.uid()
    )
  );

-- ============================================================
-- RLS — convites_admin
-- ============================================================
alter table convites_admin enable row level security;

drop policy if exists "superadmin_all_convites"   on convites_admin;
drop policy if exists "sindico_manage_convites"   on convites_admin;
drop policy if exists "admin_select_seus_convites" on convites_admin;

create policy "superadmin_all_convites"
  on convites_admin for all
  using (auth_role() = 'superadmin');

create policy "sindico_manage_convites"
  on convites_admin for all
  using (
    auth_role() = 'sindico'
    and condominio_id = (
      select condominio_id from perfis where id = auth.uid()
    )
  );

-- Admin vê convites enviados ao próprio e-mail
create policy "admin_select_seus_convites"
  on convites_admin for select
  using (
    auth_role() = 'admin'
    and email = (auth.jwt() ->> 'email')
  );

-- ============================================================
-- POLICIES DE ADMIN ATUALIZADAS — passa a usar admin_condominios
-- (substitui o "auth_role() = 'admin'" puro por "tem vínculo")
-- ============================================================

-- CONDOMINIOS — admin lê apenas os vinculados
drop policy if exists "admin_select_condominios"        on condominios;
create policy "admin_select_condominios_vinculados"
  on condominios for select
  using (
    auth_role() = 'admin'
    and id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

drop policy if exists "admin_update_condominios_vinculados" on condominios;
create policy "admin_update_condominios_vinculados"
  on condominios for update
  using (
    auth_role() = 'admin'
    and id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- PERFIS — admin gerencia perfis dos condos vinculados
drop policy if exists "admin_select_all_perfis"   on perfis;
create policy "admin_manage_perfis_vinculados"
  on perfis for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- UNIDADES
drop policy if exists "admin_select_all_unidades" on unidades;
create policy "admin_manage_unidades_vinculadas"
  on unidades for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- CHAMADOS
drop policy if exists "admin_select_all_chamados" on chamados;
create policy "admin_manage_chamados_vinculados"
  on chamados for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- COBRANCAS
drop policy if exists "admin_select_all_cobrancas" on cobrancas;
create policy "admin_manage_cobrancas_vinculadas"
  on cobrancas for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- RESERVAS
drop policy if exists "admin_select_all_reservas"  on reservas;
create policy "admin_manage_reservas_vinculadas"
  on reservas for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- FUNCIONARIOS
drop policy if exists "admin_select_funcionarios" on funcionarios;
create policy "admin_manage_funcionarios_vinculados"
  on funcionarios for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );

-- COMUNICADOS — admin pode publicar
drop policy if exists "admin_manage_comunicados_vinculados" on comunicados;
create policy "admin_manage_comunicados_vinculados"
  on comunicados for all
  using (
    auth_role() = 'admin'
    and condominio_id in (
      select condominio_id from admin_condominios
      where admin_id = auth.uid() and ativo
    )
  );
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
-- CondoOS — Migration 007
-- RLS das tabelas da migration 006: assembleias, pets, veículos, enquetes,
-- achados&perdidos, manutenção preventiva. Idempotente.

alter table assembleias              enable row level security;
alter table pautas_assembleia        enable row level security;
alter table opcoes_pauta             enable row level security;
alter table presencas_assembleia     enable row level security;
alter table votos_assembleia         enable row level security;
alter table pets                     enable row level security;
alter table veiculos                 enable row level security;
alter table enquetes                 enable row level security;
alter table opcoes_enquete           enable row level security;
alter table votos_enquete            enable row level security;
alter table achados_perdidos         enable row level security;
alter table manutencoes_preventivas  enable row level security;
alter table registros_manutencao     enable row level security;

-- Helper: usuário atual está vinculado ao condomínio (síndico/morador/porteiro do condo,
-- ou admin com vínculo, ou superadmin)
create or replace function pode_ler_condominio(p_condo uuid) returns boolean
language sql stable as $$
  select
    auth_role() = 'superadmin'
    or (auth_role() in ('sindico', 'porteiro', 'morador', 'prestador') and p_condo = auth_condominio_id())
    or (auth_role() = 'admin' and auth_admin_tem_vinculo(p_condo))
$$;

create or replace function pode_gerenciar_condominio(p_condo uuid) returns boolean
language sql stable as $$
  select
    auth_role() = 'superadmin'
    or (auth_role() = 'sindico' and p_condo = auth_condominio_id())
    or (auth_role() = 'admin' and auth_admin_tem_vinculo(p_condo))
$$;

-- ============================================================
-- ASSEMBLEIAS
-- ============================================================
drop policy if exists "leitura_assembleias"      on assembleias;
drop policy if exists "gestao_assembleias"       on assembleias;

create policy "leitura_assembleias"
  on assembleias for select
  using (pode_ler_condominio(condominio_id));

create policy "gestao_assembleias"
  on assembleias for all
  using (pode_gerenciar_condominio(condominio_id));

-- PAUTAS
drop policy if exists "leitura_pautas"  on pautas_assembleia;
drop policy if exists "gestao_pautas"   on pautas_assembleia;

create policy "leitura_pautas"
  on pautas_assembleia for select
  using (
    assembleia_id in (
      select id from assembleias where pode_ler_condominio(condominio_id)
    )
  );

create policy "gestao_pautas"
  on pautas_assembleia for all
  using (
    assembleia_id in (
      select id from assembleias where pode_gerenciar_condominio(condominio_id)
    )
  );

-- OPCOES PAUTA
drop policy if exists "leitura_opcoes_pauta"  on opcoes_pauta;
drop policy if exists "gestao_opcoes_pauta"   on opcoes_pauta;

create policy "leitura_opcoes_pauta"
  on opcoes_pauta for select
  using (
    pauta_id in (
      select p.id from pautas_assembleia p
      join assembleias a on a.id = p.assembleia_id
      where pode_ler_condominio(a.condominio_id)
    )
  );

create policy "gestao_opcoes_pauta"
  on opcoes_pauta for all
  using (
    pauta_id in (
      select p.id from pautas_assembleia p
      join assembleias a on a.id = p.assembleia_id
      where pode_gerenciar_condominio(a.condominio_id)
    )
  );

-- PRESENÇAS — morador faz check-in próprio; síndico/admin gerencia
drop policy if exists "morador_checkin_presenca" on presencas_assembleia;
drop policy if exists "leitura_presencas"        on presencas_assembleia;
drop policy if exists "gestao_presencas"         on presencas_assembleia;

create policy "morador_checkin_presenca"
  on presencas_assembleia for insert
  with check (
    perfil_id = auth.uid()
    and assembleia_id in (
      select id from assembleias where pode_ler_condominio(condominio_id)
    )
  );

create policy "leitura_presencas"
  on presencas_assembleia for select
  using (
    assembleia_id in (
      select id from assembleias where pode_ler_condominio(condominio_id)
    )
  );

create policy "gestao_presencas"
  on presencas_assembleia for all
  using (
    assembleia_id in (
      select id from assembleias where pode_gerenciar_condominio(condominio_id)
    )
  );

-- VOTOS ASSEMBLEIA
drop policy if exists "morador_vota"          on votos_assembleia;
drop policy if exists "leitura_votos_assemb"  on votos_assembleia;

create policy "morador_vota"
  on votos_assembleia for insert
  with check (
    perfil_id = auth.uid()
    and pauta_id in (
      select p.id from pautas_assembleia p
      join assembleias a on a.id = p.assembleia_id
      where pode_ler_condominio(a.condominio_id)
        and a.status = 'em_andamento'
        and not p.encerrada
    )
  );

create policy "leitura_votos_assemb"
  on votos_assembleia for select
  using (
    pauta_id in (
      select p.id from pautas_assembleia p
      join assembleias a on a.id = p.assembleia_id
      where pode_gerenciar_condominio(a.condominio_id)
    )
    or perfil_id = auth.uid()
  );

-- ============================================================
-- PETS — morador gerencia próprios; síndico/porteiro/admin lê tudo
-- ============================================================
drop policy if exists "morador_gerencia_pets"   on pets;
drop policy if exists "staff_le_pets"           on pets;
drop policy if exists "gestao_pets_condo"       on pets;

create policy "morador_gerencia_pets"
  on pets for all
  using (auth_role() = 'morador' and morador_id = auth.uid())
  with check (auth_role() = 'morador' and morador_id = auth.uid());

create policy "staff_le_pets"
  on pets for select
  using (
    auth_role() in ('porteiro', 'sindico', 'admin', 'superadmin')
    and pode_ler_condominio(condominio_id)
  );

create policy "gestao_pets_condo"
  on pets for all
  using (pode_gerenciar_condominio(condominio_id));

-- ============================================================
-- VEÍCULOS — mesma lógica dos pets
-- ============================================================
drop policy if exists "morador_gerencia_veiculos" on veiculos;
drop policy if exists "staff_le_veiculos"         on veiculos;
drop policy if exists "gestao_veiculos_condo"     on veiculos;

create policy "morador_gerencia_veiculos"
  on veiculos for all
  using (auth_role() = 'morador' and morador_id = auth.uid())
  with check (auth_role() = 'morador' and morador_id = auth.uid());

create policy "staff_le_veiculos"
  on veiculos for select
  using (
    auth_role() in ('porteiro', 'sindico', 'admin', 'superadmin')
    and pode_ler_condominio(condominio_id)
  );

create policy "gestao_veiculos_condo"
  on veiculos for all
  using (pode_gerenciar_condominio(condominio_id));

-- ============================================================
-- ENQUETES
-- ============================================================
drop policy if exists "leitura_enquetes"   on enquetes;
drop policy if exists "gestao_enquetes"    on enquetes;

create policy "leitura_enquetes"
  on enquetes for select
  using (
    pode_ler_condominio(condominio_id)
    and (status in ('aberta', 'encerrada') or pode_gerenciar_condominio(condominio_id))
  );

create policy "gestao_enquetes"
  on enquetes for all
  using (pode_gerenciar_condominio(condominio_id));

-- OPCOES ENQUETE
drop policy if exists "leitura_opcoes_enquete" on opcoes_enquete;
drop policy if exists "gestao_opcoes_enquete"  on opcoes_enquete;

create policy "leitura_opcoes_enquete"
  on opcoes_enquete for select
  using (
    enquete_id in (
      select id from enquetes where pode_ler_condominio(condominio_id)
    )
  );

create policy "gestao_opcoes_enquete"
  on opcoes_enquete for all
  using (
    enquete_id in (
      select id from enquetes where pode_gerenciar_condominio(condominio_id)
    )
  );

-- VOTOS ENQUETE
drop policy if exists "morador_vota_enquete" on votos_enquete;
drop policy if exists "leitura_votos_enquete" on votos_enquete;

create policy "morador_vota_enquete"
  on votos_enquete for insert
  with check (
    perfil_id = auth.uid()
    and enquete_id in (
      select id from enquetes
      where pode_ler_condominio(condominio_id)
        and status = 'aberta'
        and (encerra_em is null or encerra_em > now())
    )
  );

create policy "leitura_votos_enquete"
  on votos_enquete for select
  using (
    perfil_id = auth.uid()
    or enquete_id in (
      select id from enquetes
      where pode_gerenciar_condominio(condominio_id)
        or (publica_resultado and pode_ler_condominio(condominio_id))
    )
  );

-- ============================================================
-- ACHADOS & PERDIDOS
-- ============================================================
drop policy if exists "leitura_achados"   on achados_perdidos;
drop policy if exists "gestao_achados"    on achados_perdidos;

create policy "leitura_achados"
  on achados_perdidos for select
  using (pode_ler_condominio(condominio_id));

create policy "gestao_achados"
  on achados_perdidos for all
  using (
    auth_role() in ('porteiro', 'sindico', 'admin', 'superadmin')
    and pode_ler_condominio(condominio_id)
  );

-- ============================================================
-- MANUTENÇÃO PREVENTIVA
-- ============================================================
drop policy if exists "leitura_manut"   on manutencoes_preventivas;
drop policy if exists "gestao_manut"    on manutencoes_preventivas;

create policy "leitura_manut"
  on manutencoes_preventivas for select
  using (pode_ler_condominio(condominio_id));

create policy "gestao_manut"
  on manutencoes_preventivas for all
  using (pode_gerenciar_condominio(condominio_id));

drop policy if exists "leitura_registros_manut" on registros_manutencao;
drop policy if exists "gestao_registros_manut"  on registros_manutencao;

create policy "leitura_registros_manut"
  on registros_manutencao for select
  using (
    manutencao_id in (
      select id from manutencoes_preventivas where pode_ler_condominio(condominio_id)
    )
  );

create policy "gestao_registros_manut"
  on registros_manutencao for all
  using (
    manutencao_id in (
      select id from manutencoes_preventivas where pode_gerenciar_condominio(condominio_id)
    )
  );
