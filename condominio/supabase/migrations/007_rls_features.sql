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
