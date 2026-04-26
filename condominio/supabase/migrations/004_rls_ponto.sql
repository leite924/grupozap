-- CondoOS — Migration 004
-- RLS: funcionários, configurações de ponto, registros de ponto, storage.
-- Idempotente: pode ser reaplicada sem erro.

alter table funcionarios          enable row level security;
alter table ponto_configuracoes   enable row level security;
alter table registros_ponto       enable row level security;

-- ============================================================
-- FUNCIONARIOS
-- ============================================================

drop policy if exists "superadmin_all_funcionarios"        on funcionarios;
drop policy if exists "admin_select_funcionarios"          on funcionarios;
drop policy if exists "sindico_all_funcionarios_condo"     on funcionarios;
drop policy if exists "porteiro_select_funcionarios_condo" on funcionarios;
drop policy if exists "funcionario_select_self"            on funcionarios;

create policy "superadmin_all_funcionarios"
  on funcionarios for all
  using (auth_role() = 'superadmin');

create policy "admin_select_funcionarios"
  on funcionarios for select
  using (auth_role() = 'admin');

create policy "sindico_all_funcionarios_condo"
  on funcionarios for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "porteiro_select_funcionarios_condo"
  on funcionarios for select
  using (auth_role() = 'porteiro' and condominio_id = auth_condominio_id());

create policy "funcionario_select_self"
  on funcionarios for select
  using (perfil_id = auth.uid());

-- ============================================================
-- PONTO_CONFIGURACOES
-- ============================================================

drop policy if exists "superadmin_all_ponto_config"          on ponto_configuracoes;
drop policy if exists "sindico_all_ponto_config_condo"       on ponto_configuracoes;
drop policy if exists "members_select_ponto_config_condo"    on ponto_configuracoes;

create policy "superadmin_all_ponto_config"
  on ponto_configuracoes for all
  using (auth_role() = 'superadmin');

create policy "sindico_all_ponto_config_condo"
  on ponto_configuracoes for all
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "members_select_ponto_config_condo"
  on ponto_configuracoes for select
  using (
    auth_role() in ('porteiro', 'sindico', 'admin')
    and condominio_id = auth_condominio_id()
  );

-- ============================================================
-- REGISTROS_PONTO
-- Registros são imutáveis: nenhum UPDATE/DELETE permitido (Portaria 671/2021).
-- Ajustes geram novo registro com origem='manual_ajuste' apontando para o original.
-- ============================================================

drop policy if exists "superadmin_select_registros"        on registros_ponto;
drop policy if exists "admin_select_registros"             on registros_ponto;
drop policy if exists "sindico_select_registros_condo"     on registros_ponto;
drop policy if exists "sindico_insert_ajuste_registros"    on registros_ponto;
drop policy if exists "porteiro_insert_proprio_ponto"      on registros_ponto;
drop policy if exists "porteiro_select_proprio_ponto"      on registros_ponto;

create policy "superadmin_select_registros"
  on registros_ponto for select
  using (auth_role() = 'superadmin');

create policy "admin_select_registros"
  on registros_ponto for select
  using (auth_role() = 'admin');

create policy "sindico_select_registros_condo"
  on registros_ponto for select
  using (auth_role() = 'sindico' and condominio_id = auth_condominio_id());

create policy "sindico_insert_ajuste_registros"
  on registros_ponto for insert
  with check (
    auth_role() = 'sindico'
    and condominio_id = auth_condominio_id()
    and origem = 'manual_ajuste'
    and ajuste_de_id is not null
  );

create policy "porteiro_insert_proprio_ponto"
  on registros_ponto for insert
  with check (
    auth_role() = 'porteiro'
    and condominio_id = auth_condominio_id()
    and origem = 'rep_p_app'
    and funcionario_id in (
      select id from funcionarios where perfil_id = auth.uid()
    )
  );

create policy "porteiro_select_proprio_ponto"
  on registros_ponto for select
  using (
    auth_role() = 'porteiro'
    and funcionario_id in (
      select id from funcionarios where perfil_id = auth.uid()
    )
  );

-- ============================================================
-- STORAGE — fotos de ponto e funcionários
-- ============================================================

drop policy if exists "ponto_fotos_insert_proprio"      on storage.objects;
drop policy if exists "ponto_fotos_select_sindico"      on storage.objects;
drop policy if exists "ponto_fotos_select_proprio"      on storage.objects;
drop policy if exists "funcionarios_fotos_sindico"      on storage.objects;
drop policy if exists "funcionarios_fotos_self_read"    on storage.objects;

-- ponto-fotos: leitura por síndico/admin/superadmin do mesmo condomínio,
-- e pelo próprio porteiro que registrou. Convenção de path: <condominio_id>/<funcionario_id>/<arquivo>
create policy "ponto_fotos_insert_proprio"
  on storage.objects for insert
  with check (
    bucket_id = 'ponto-fotos'
    and (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
  );

create policy "ponto_fotos_select_sindico"
  on storage.objects for select
  using (
    bucket_id = 'ponto-fotos'
    and auth_role() in ('sindico', 'admin', 'superadmin')
    and (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
  );

create policy "ponto_fotos_select_proprio"
  on storage.objects for select
  using (
    bucket_id = 'ponto-fotos'
    and (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
    and (storage.foldername(name))[2] in (
      select id::text from funcionarios where perfil_id = auth.uid()
    )
  );

-- funcionarios-fotos: cadastro biométrico — síndico gerencia, funcionário lê
create policy "funcionarios_fotos_sindico"
  on storage.objects for all
  using (
    bucket_id = 'funcionarios-fotos'
    and auth_role() in ('sindico', 'admin', 'superadmin')
    and (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
  );

create policy "funcionarios_fotos_self_read"
  on storage.objects for select
  using (
    bucket_id = 'funcionarios-fotos'
    and (storage.foldername(name))[1] = (auth.jwt() -> 'user_metadata' ->> 'condominio_id')
    and (storage.foldername(name))[2] in (
      select id::text from funcionarios where perfil_id = auth.uid()
    )
  );
