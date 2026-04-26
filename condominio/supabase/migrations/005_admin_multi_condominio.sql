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
