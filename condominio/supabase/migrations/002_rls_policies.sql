-- CondoOS RLS Policies
-- Migration 002 — Row Level Security

-- Enable RLS on all tables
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

-- Helper functions to extract JWT claims
create or replace function auth_role() returns text language sql stable as $$
  select coalesce(auth.jwt() ->> 'role', (auth.jwt() -> 'user_metadata' ->> 'role'))
$$;

create or replace function auth_condominio_id() returns uuid language sql stable as $$
  select coalesce(
    (auth.jwt() ->> 'condominio_id'),
    (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
  )::uuid
$$;

-- ============================================================
-- CONDOMINIOS POLICIES
-- ============================================================

-- Superadmin can do everything
create policy "superadmin_all_condominios"
  on condominios for all
  using (auth_role() = 'superadmin');

-- Admin sees their condominios
create policy "admin_select_condominios"
  on condominios for select
  using (auth_role() = 'admin');

-- Members see only their condominio
create policy "members_select_condominio"
  on condominios for select
  using (
    auth_role() in ('sindico', 'porteiro', 'morador', 'prestador')
    and id = auth_condominio_id()
  );

-- Sindico can update own condominio
create policy "sindico_update_condominio"
  on condominios for update
  using (auth_role() = 'sindico' and id = auth_condominio_id());

-- ============================================================
-- PERFIS POLICIES
-- ============================================================

create policy "superadmin_all_perfis"
  on perfis for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_perfis_condo"
  on perfis for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "admin_select_all_perfis"
  on perfis for select
  using (auth_role() = 'admin');

create policy "porteiro_select_perfis_condo"
  on perfis for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_select_own_perfil"
  on perfis for select
  using (auth_role() = 'morador' and id = auth.uid());

create policy "morador_update_own_perfil"
  on perfis for update
  using (auth_role() = 'morador' and id = auth.uid());

create policy "prestador_select_own_perfil"
  on perfis for select
  using (auth_role() = 'prestador' and id = auth.uid());

-- ============================================================
-- UNIDADES POLICIES
-- ============================================================

create policy "superadmin_all_unidades"
  on unidades for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_unidades_condo"
  on unidades for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "admin_select_all_unidades"
  on unidades for select
  using (auth_role() = 'admin');

create policy "porteiro_select_unidades_condo"
  on unidades for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_select_own_unidade"
  on unidades for select
  using (auth_role() = 'morador' and morador_id = auth.uid());

-- ============================================================
-- CHAMADOS POLICIES
-- ============================================================

create policy "superadmin_all_chamados"
  on chamados for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_chamados_condo"
  on chamados for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "admin_select_all_chamados"
  on chamados for select
  using (auth_role() = 'admin');

create policy "porteiro_insert_chamados"
  on chamados for insert
  with check (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "porteiro_select_chamados_condo"
  on chamados for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_insert_chamado"
  on chamados for insert
  with check (auth_role() = 'morador' and solicitante_id = auth.uid() and condominio_id = auth_condominio_id());

create policy "morador_select_own_chamados"
  on chamados for select
  using (auth_role() = 'morador' and solicitante_id = auth.uid());

create policy "prestador_select_assigned_chamados"
  on chamados for select
  using (auth_role() = 'prestador' and prestador_id = auth.uid());

create policy "prestador_update_assigned_chamados"
  on chamados for update
  using (auth_role() = 'prestador' and prestador_id = auth.uid());

-- ============================================================
-- RESERVAS POLICIES
-- ============================================================

create policy "superadmin_all_reservas"
  on reservas for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_reservas_condo"
  on reservas for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "admin_select_all_reservas"
  on reservas for select
  using (auth_role() = 'admin');

create policy "porteiro_select_reservas_condo"
  on reservas for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_insert_reserva"
  on reservas for insert
  with check (auth_role() = 'morador' and morador_id = auth.uid() and condominio_id = auth_condominio_id());

create policy "morador_select_own_reservas"
  on reservas for select
  using (auth_role() = 'morador' and morador_id = auth.uid());

-- ============================================================
-- ACESSOS POLICIES
-- ============================================================

create policy "superadmin_all_acessos"
  on acessos for all
  using (auth_role() = 'superadmin');

create policy "sindico_select_update_acessos"
  on acessos for select
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "sindico_update_acessos"
  on acessos for update
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "porteiro_all_acessos_condo"
  on acessos for all
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_select_own_acessos"
  on acessos for select
  using (auth_role() = 'morador' and unidade_destino in (
    select id from unidades where morador_id = auth.uid()
  ));

-- ============================================================
-- COBRANCAS POLICIES
-- ============================================================

create policy "superadmin_all_cobrancas"
  on cobrancas for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_cobrancas_condo"
  on cobrancas for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "admin_select_all_cobrancas"
  on cobrancas for select
  using (auth_role() = 'admin');

create policy "morador_select_own_cobrancas"
  on cobrancas for select
  using (
    auth_role() = 'morador'
    and unidade_id in (select id from unidades where morador_id = auth.uid())
  );

-- ============================================================
-- COMUNICADOS POLICIES
-- ============================================================

create policy "superadmin_all_comunicados"
  on comunicados for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_comunicados_condo"
  on comunicados for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "members_select_comunicados_condo"
  on comunicados for select
  using (
    auth_role() in ('porteiro', 'morador')
    and condominio_id = auth_condominio_id()
  );

-- ============================================================
-- ENCOMENDAS POLICIES
-- ============================================================

create policy "superadmin_all_encomendas"
  on encomendas for all
  using (auth_role() = 'superadmin');

create policy "sindico_select_encomendas"
  on encomendas for select
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "porteiro_all_encomendas_condo"
  on encomendas for all
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "morador_select_own_encomendas"
  on encomendas for select
  using (
    auth_role() = 'morador'
    and unidade_id in (select id from unidades where morador_id = auth.uid())
  );

-- ============================================================
-- VISITANTES PRÉ-AUTORIZADOS POLICIES
-- ============================================================

create policy "morador_all_own_visitantes"
  on visitantes_pre_autorizados for all
  using (auth_role() = 'morador' and morador_id = auth.uid());

create policy "porteiro_select_visitantes_condo"
  on visitantes_pre_autorizados for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "sindico_select_visitantes_condo"
  on visitantes_pre_autorizados for select
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

-- ============================================================
-- DOCUMENTOS POLICIES
-- ============================================================

create policy "sindico_all_documentos_condo"
  on documentos for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "members_select_public_docs"
  on documentos for select
  using (
    auth_role() in ('morador', 'porteiro')
    and condominio_id = auth_condominio_id()
    and publico = true
  );

-- ============================================================
-- PRESTADORES POLICIES
-- ============================================================

create policy "sindico_select_prestadores"
  on prestadores for select
  using (auth_role() = 'sindico');

create policy "prestador_select_own"
  on prestadores for select
  using (auth_role() = 'prestador' and user_id = auth.uid());

create policy "prestador_update_own"
  on prestadores for update
  using (auth_role() = 'prestador' and user_id = auth.uid());

create policy "superadmin_all_prestadores"
  on prestadores for all
  using (auth_role() = 'superadmin');

-- ============================================================
-- PROPOSTAS POLICIES
-- ============================================================

create policy "prestador_all_own_propostas"
  on propostas for all
  using (auth_role() = 'prestador' and prestador_id = auth.uid());

create policy "sindico_all_propostas_condo"
  on propostas for all
  using (
    auth_role() = 'sindico'
    and chamado_id in (select id from chamados where condominio_id = auth_condominio_id())
  );

-- ============================================================
-- LOGS AUDITORIA POLICIES
-- ============================================================

create policy "superadmin_all_logs"
  on logs_auditoria for all
  using (auth_role() = 'superadmin');

create policy "sindico_insert_logs"
  on logs_auditoria for insert
  with check (auth_role() = 'sindico' and condominio_id = auth_condominio_id());
