#!/usr/bin/env node
/**
 * CondoOS — Seed de usuários e funcionários
 *
 * Cria via Supabase Admin API:
 *   - Superadmin (admin SaaS)
 *   - Admin SaaS secundário
 *   - Síndico, Porteiro, Morador do "Edifício Aurora"
 *   - Funcionários extras (zelador, faxineiro, jardineiro, manutenção)
 *   - Configuração de ponto eletrônico (lat/lng do Edifício Aurora — Av. Paulista 1000)
 *
 * Uso:
 *   node scripts/seed-users.mjs
 *
 * Variáveis necessárias em apps/web/.env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Idempotente: pode rodar várias vezes — atualiza usuário/funcionário se já existir.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const __dirname = dirname(fileURLToPath(import.meta.url))

// --- carrega .env.local ---
function loadEnv() {
  const envPath = resolve(__dirname, '../apps/web/.env.local')
  const raw = readFileSync(envPath, 'utf8')
  const env = {}
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/)
    if (m) env[m[1]] = m[2].trim()
  }
  return env
}

const env = loadEnv()
const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes em apps/web/.env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// IDs do seed.sql
const CONDO_AURORA = '00000000-0000-0000-0000-000000000001'
const CONDO_PINHEIROS = '00000000-0000-0000-0000-000000000002'

// =================================================================
// USUÁRIOS QUE VÃO TER LOGIN (auth.users + perfis)
// =================================================================
const usuarios = [
  {
    email: 'super@condoos.com.br',
    password: 'Super@2026',
    role: 'superadmin',
    nome: 'Administrador SaaS',
    condominio_id: CONDO_AURORA, // não é usado, mas precisa pra constraint
    telefone: '11999990000',
  },
  {
    email: 'admin@condoos.com.br',
    password: 'Admin@2026',
    role: 'admin',
    nome: 'Administrador Plataforma',
    condominio_id: CONDO_AURORA,
    telefone: '11999990010',
  },
  {
    email: 'sindico@aurora.com.br',
    password: 'Sindico@2026',
    role: 'sindico',
    nome: 'Carlos Oliveira',
    condominio_id: CONDO_AURORA,
    telefone: '11999990001',
    cpf: '12345678900',
  },
  {
    email: 'porteiro@aurora.com.br',
    password: 'Porteiro@2026',
    role: 'porteiro',
    nome: 'José Silva',
    condominio_id: CONDO_AURORA,
    telefone: '11999990002',
    cpf: '23456789011',
    funcionario: {
      cargo: 'porteiro',
      pis_pasep: '12345678901',
      matricula: 'P001',
      data_admissao: '2023-01-15',
      regime: '12x36',
      jornada_inicio: '06:00',
      jornada_fim: '18:00',
      intervalo_minutos: 60,
      salario_base: 2400.0,
      ctps: '4567890-1',
    },
  },
  {
    email: 'morador@aurora.com.br',
    password: 'Morador@2026',
    role: 'morador',
    nome: 'Ana Costa',
    condominio_id: CONDO_AURORA,
    telefone: '11999990003',
    cpf: '34567890122',
  },
]

// =================================================================
// FUNCIONÁRIOS SEM LOGIN (apenas cadastro p/ folha + ponto via tablet)
// =================================================================
const funcionariosExtras = [
  {
    nome: 'Maria de Souza',
    cpf: '45678901233',
    pis_pasep: '23456789012',
    cargo: 'zelador',
    matricula: 'Z001',
    data_admissao: '2022-06-01',
    regime: '44h_semana',
    jornada_inicio: '07:00',
    jornada_fim: '16:00',
    intervalo_minutos: 60,
    salario_base: 2200.0,
    telefone: '11999990020',
    ctps: '5678901-2',
  },
  {
    nome: 'Roberto Pereira',
    cpf: '56789012344',
    pis_pasep: '34567890123',
    cargo: 'faxineiro',
    matricula: 'F001',
    data_admissao: '2024-02-10',
    regime: '6x1',
    jornada_inicio: '07:00',
    jornada_fim: '15:00',
    intervalo_minutos: 60,
    salario_base: 1650.0,
    telefone: '11999990021',
    ctps: '6789012-3',
  },
  {
    nome: 'Pedro Almeida',
    cpf: '67890123455',
    pis_pasep: '45678901234',
    cargo: 'jardineiro',
    matricula: 'J001',
    data_admissao: '2023-09-05',
    regime: '5x2',
    jornada_inicio: '08:00',
    jornada_fim: '17:00',
    intervalo_minutos: 60,
    salario_base: 1900.0,
    telefone: '11999990022',
    ctps: '7890123-4',
  },
  {
    nome: 'Lucas Ferreira',
    cpf: '78901234566',
    pis_pasep: '56789012345',
    cargo: 'manutencao',
    matricula: 'M001',
    data_admissao: '2024-08-20',
    regime: '44h_semana',
    jornada_inicio: '08:00',
    jornada_fim: '17:00',
    intervalo_minutos: 60,
    salario_base: 2500.0,
    telefone: '11999990023',
    ctps: '8901234-5',
  },
]

// =================================================================
// CONFIGURAÇÃO DE PONTO — Edifício Aurora (Av. Paulista, 1000)
// =================================================================
const pontoConfig = {
  condominio_id: CONDO_AURORA,
  latitude: -23.5613,
  longitude: -46.6565,
  raio_metros: 150,
  exigir_foto: true,
  exigir_localizacao: true,
  fuso_horario: 'America/Sao_Paulo',
  cnpj_empregador: '12345678000199',
  razao_social: 'Condomínio Edifício Aurora',
}

// =================================================================
// HELPERS
// =================================================================
async function findUserByEmail(email) {
  // Tenta primeiro a admin API; se falhar (alguns projetos têm erro no listUsers),
  // tentamos buscar via tabela perfis (que tem mesmo id do auth.users).
  try {
    const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 })
    if (error) throw error
    return data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
  } catch {
    const { data: perfil } = await supabase
      .from('perfis')
      .select('id, email')
      .eq('email', email)
      .maybeSingle()
    if (!perfil) return null
    return { id: perfil.id, email: perfil.email }
  }
}

async function upsertUser(u) {
  const userMetadata = {
    role: u.role,
    nome: u.nome,
    condominio_id: u.condominio_id,
  }
  let userId
  let existing = await findUserByEmail(u.email)

  // Se não achou via lookup, tenta criar; se o e-mail já existir, recupera pelo erro.
  if (!existing) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: userMetadata,
    })
    if (error) {
      const msg = error.message || ''
      if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('registered')) {
        existing = await findUserByEmail(u.email)
        if (!existing) {
          throw new Error(`Usuário ${u.email} já existe mas não consegui localizá-lo: ${msg}`)
        }
      } else {
        throw error
      }
    } else {
      userId = data.user.id
      console.log(`+ Criado:    ${u.email} (${u.role})`)
    }
  }

  if (existing) {
    const { data, error } = await supabase.auth.admin.updateUserById(existing.id, {
      password: u.password,
      email_confirm: true,
      user_metadata: userMetadata,
    })
    if (error) throw error
    userId = data.user.id
    console.log(`✓ Atualizado: ${u.email} (${u.role})`)
  }

  // Upsert perfil
  const { error: perfErr } = await supabase.from('perfis').upsert(
    {
      id: userId,
      condominio_id: u.condominio_id,
      role: u.role,
      nome: u.nome,
      email: u.email,
      telefone: u.telefone,
      cpf: u.cpf,
      ativo: true,
    },
    { onConflict: 'id' }
  )
  if (perfErr) throw perfErr

  return userId
}

async function upsertFuncionario(condominioId, perfilId, dados) {
  const cpf = dados.cpf.replace(/\D/g, '')
  const { data: existing } = await supabase
    .from('funcionarios')
    .select('id')
    .eq('condominio_id', condominioId)
    .eq('cpf', cpf)
    .maybeSingle()

  const payload = {
    condominio_id: condominioId,
    perfil_id: perfilId,
    nome: dados.nome,
    cpf,
    pis_pasep: dados.pis_pasep?.replace(/\D/g, '') ?? null,
    cargo: dados.cargo,
    matricula: dados.matricula,
    ctps: dados.ctps,
    data_admissao: dados.data_admissao,
    regime: dados.regime,
    carga_horaria_sem: dados.carga_horaria_sem ?? 44,
    jornada_inicio: dados.jornada_inicio,
    jornada_fim: dados.jornada_fim,
    intervalo_minutos: dados.intervalo_minutos ?? 60,
    salario_base: dados.salario_base,
    telefone: dados.telefone,
    ativo: true,
  }

  if (existing) {
    const { error } = await supabase.from('funcionarios').update(payload).eq('id', existing.id)
    if (error) throw error
    console.log(`  ↳ funcionário atualizado: ${dados.nome} (${dados.cargo})`)
  } else {
    const { error } = await supabase.from('funcionarios').insert(payload)
    if (error) throw error
    console.log(`  ↳ funcionário criado:    ${dados.nome} (${dados.cargo})`)
  }
}

async function vincularMoradorEmUnidade(condominioId, perfilId, bloco, numero) {
  const { error } = await supabase
    .from('unidades')
    .update({ morador_id: perfilId })
    .eq('condominio_id', condominioId)
    .eq('bloco', bloco)
    .eq('numero', numero)
  if (error) throw error
  console.log(`✓ Morador vinculado à unidade ${bloco}-${numero}`)
}

async function upsertPontoConfig() {
  const { error } = await supabase.from('ponto_configuracoes').upsert(pontoConfig, {
    onConflict: 'condominio_id',
  })
  if (error) throw error
  console.log('✓ Configuração de ponto salva (Av. Paulista 1000, raio 150m)')
}

// =================================================================
// RUN
// =================================================================
async function main() {
  console.log('—— Seed de usuários CondoOS ——\n')

  const idsPorEmail = {}
  const falhas = []
  for (const u of usuarios) {
    try {
      const id = await upsertUser(u)
      idsPorEmail[u.email] = id
      if (u.funcionario) {
        await upsertFuncionario(u.condominio_id, id, { ...u.funcionario, nome: u.nome, cpf: u.cpf })
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      console.log(`⚠️  Falha em ${u.email}: ${msg}`)
      falhas.push({ email: u.email, role: u.role, motivo: msg })
    }
  }

  // Vincula morador (Ana Costa) à unidade A-101 do seed.sql
  if (idsPorEmail['morador@aurora.com.br']) {
    await vincularMoradorEmUnidade(
      CONDO_AURORA,
      idsPorEmail['morador@aurora.com.br'],
      'A',
      '101'
    )
  }

  console.log('\n— Funcionários extras (sem login, batem ponto via tablet) —')
  for (const f of funcionariosExtras) {
    await upsertFuncionario(CONDO_AURORA, null, f)
  }

  console.log('\n— Configuração de ponto eletrônico —')
  await upsertPontoConfig()

  // Vincula admin@condoos.com.br aos 2 condomínios para demonstrar multi-condomínio
  if (idsPorEmail['admin@condoos.com.br']) {
    console.log('\n— Vinculando admin como administradora multi-condomínio —')
    const adminId = idsPorEmail['admin@condoos.com.br']
    const sindicoId = idsPorEmail['sindico@aurora.com.br']
    for (const condoId of [CONDO_AURORA, CONDO_PINHEIROS]) {
      const { error } = await supabase.from('admin_condominios').upsert(
        {
          admin_id: adminId,
          condominio_id: condoId,
          convidado_por: sindicoId ?? null,
          convite_aceito_em: new Date().toISOString(),
          ativo: true,
        },
        { onConflict: 'admin_id,condominio_id' }
      )
      if (error) {
        console.log(`  ⚠️ não consegui vincular ${condoId}: ${error.message}`)
      } else {
        console.log(`  ✓ admin vinculada ao condomínio ${condoId === CONDO_AURORA ? 'Aurora' : 'Pinheiros'}`)
      }
    }
    // Define um condomínio ativo inicial
    await supabase.auth.admin.updateUserById(adminId, {
      app_metadata: { active_condominio_id: CONDO_AURORA },
    })
    console.log('  ✓ condomínio ativo inicial: Aurora')
  }

  console.log('\n✅ Seed concluído!\n')
  console.log('CREDENCIAIS:')
  console.log('────────────────────────────────────────────────')
  for (const u of usuarios) {
    const ok = idsPorEmail[u.email] ? '✓' : '✗'
    console.log(`  ${ok} ${u.role.padEnd(11)} → ${u.email}  /  ${u.password}`)
  }
  console.log('────────────────────────────────────────────────')

  if (falhas.length > 0) {
    console.log('\n⚠️  USUÁRIOS QUE FALHARAM:')
    for (const f of falhas) {
      console.log(`  • ${f.email} (${f.role}): ${f.motivo}`)
    }
    console.log('\n💡 Provavelmente há um auth.users órfão com esse email.')
    console.log('   Cole no SQL Editor para investigar:')
    console.log('   ────────────────────────────────────────────')
    console.log('   select id, email, created_at from auth.users')
    console.log("    where email in (" + falhas.map((f) => `'${f.email}'`).join(', ') + ");")
    console.log('   ────────────────────────────────────────────')
    console.log('   Para limpar e recriar, execute no SQL Editor:')
    console.log("   delete from auth.users where email = 'admin@condoos.com.br';")
    console.log('   E rode `npm run seed:users` novamente.\n')
  }
  console.log('\nLocalização do condomínio (geofence): -23.5613, -46.6565 (raio 150m)')
  console.log('Para testar bater ponto fora do escritório, ajuste em /sindico/funcionarios > Configurar ponto.')
}

main().catch((e) => {
  console.error('❌ Erro:', e.message ?? e)
  process.exit(1)
})
