'use server'

import { createClient } from '@condoos/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { sendEmail, emailTemplateConvite } from '@/lib/email'

const ACTIVE_CONDO_COOKIE = 'condoos_active_condo'

function getServiceRoleClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

// ========================================================================
// SÍNDICO: gerenciar administradoras vinculadas ao condomínio
// ========================================================================

async function requireSindico() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  if (user.user_metadata?.role !== 'sindico' && user.user_metadata?.role !== 'superadmin') {
    throw new Error('Apenas síndico pode gerenciar administradoras')
  }
  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id, nome')
    .eq('id', user.id)
    .single()
  if (!perfil) throw new Error('Perfil não encontrado')
  return { supabase, user, perfil }
}

export async function convidarAdminPorEmail(input: {
  email: string
  mensagem?: string
}) {
  const { supabase, user, perfil } = await requireSindico()
  const condominioId = (perfil as { condominio_id: string }).condominio_id
  const nomeConvidador = (perfil as { nome: string }).nome

  // Pega nome do condomínio
  const { data: condo } = await supabase
    .from('condominios')
    .select('nome')
    .eq('id', condominioId)
    .single()

  // Cria convite
  const { data: convite, error } = await supabase
    .from('convites_admin')
    .insert({
      condominio_id: condominioId,
      email: input.email.toLowerCase().trim(),
      mensagem: input.mensagem,
      convidado_por: user.id,
    })
    .select('token, email')
    .single()
  if (error) throw error

  // Monta link
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const link = `${baseUrl}/convite/${(convite as { token: string }).token}`

  // Envia e-mail (ou loga se sem RESEND_API_KEY)
  const html = emailTemplateConvite({
    condominio: (condo as { nome: string } | null)?.nome ?? 'Condomínio',
    convidador: nomeConvidador,
    link,
    mensagem: input.mensagem,
  })
  const result = await sendEmail({
    to: input.email,
    subject: `Convite para administrar ${(condo as { nome: string } | null)?.nome ?? 'um condomínio'} no CondoOS`,
    html,
  })

  revalidatePath('/sindico/configuracoes/administradoras')
  return {
    enviado: result.delivered,
    link,
    email: (convite as { email: string }).email,
  }
}

export async function vincularAdminExistente(input: { adminId: string }) {
  const { supabase, user, perfil } = await requireSindico()
  const condominioId = (perfil as { condominio_id: string }).condominio_id

  // Verifica se o user é admin
  const { data: alvo } = await supabase
    .from('perfis')
    .select('id, role')
    .eq('id', input.adminId)
    .single()
  if (!alvo) throw new Error('Administrador não encontrado')
  if ((alvo as { role: string }).role !== 'admin') {
    throw new Error('Esse usuário não é uma administradora')
  }

  const { error } = await supabase
    .from('admin_condominios')
    .upsert(
      {
        admin_id: input.adminId,
        condominio_id: condominioId,
        convidado_por: user.id,
        convite_aceito_em: new Date().toISOString(),
        ativo: true,
      },
      { onConflict: 'admin_id,condominio_id' }
    )
  if (error) throw error

  revalidatePath('/sindico/configuracoes/administradoras')
}

export async function removerAdmin(input: { adminId: string }) {
  const { supabase, perfil } = await requireSindico()
  const condominioId = (perfil as { condominio_id: string }).condominio_id

  const { error } = await supabase
    .from('admin_condominios')
    .update({ ativo: false })
    .eq('admin_id', input.adminId)
    .eq('condominio_id', condominioId)
  if (error) throw error

  revalidatePath('/sindico/configuracoes/administradoras')
}

export async function cancelarConvite(input: { conviteId: string }) {
  const { supabase, perfil } = await requireSindico()
  const condominioId = (perfil as { condominio_id: string }).condominio_id

  const { error } = await supabase
    .from('convites_admin')
    .update({ cancelado_em: new Date().toISOString() })
    .eq('id', input.conviteId)
    .eq('condominio_id', condominioId)
  if (error) throw error

  revalidatePath('/sindico/configuracoes/administradoras')
}

// ========================================================================
// ADMIN: aceitar convite + selecionar condomínio ativo
// ========================================================================

/**
 * Admin aceita convite via token. Cria entrada em admin_condominios.
 * Pode ser chamado por usuário já logado (com role admin) ou ainda não logado
 * (nesse caso o caller deve garantir auth antes).
 */
export async function aceitarConvite(token: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Faça login antes de aceitar o convite')

  // Buscar convite via service role (pra ignorar RLS — token público funciona como auth)
  const service = getServiceRoleClient()
  const { data: convite } = await service
    .from('convites_admin')
    .select('*')
    .eq('token', token)
    .maybeSingle()

  if (!convite) throw new Error('Convite inválido ou expirado')
  const c = convite as {
    id: string
    condominio_id: string
    email: string
    aceito_em: string | null
    cancelado_em: string | null
    expira_em: string
  }

  if (c.aceito_em) throw new Error('Convite já foi aceito anteriormente')
  if (c.cancelado_em) throw new Error('Convite foi cancelado')
  if (new Date(c.expira_em) < new Date()) throw new Error('Convite expirou')
  if (c.email.toLowerCase() !== user.email?.toLowerCase()) {
    throw new Error(`Este convite é para ${c.email}. Faça login com esse e-mail.`)
  }

  // Garantir role 'admin' no user_metadata
  if (user.user_metadata?.role !== 'admin' && user.user_metadata?.role !== 'superadmin') {
    await service.auth.admin.updateUserById(user.id, {
      user_metadata: { ...user.user_metadata, role: 'admin' },
    })
  }

  // Garantir perfil com role admin
  await service.from('perfis').upsert(
    {
      id: user.id,
      condominio_id: c.condominio_id, // FK exige um condominio_id; guardamos o primeiro vinculado
      role: 'admin',
      nome: user.user_metadata?.nome ?? user.email ?? 'Administradora',
      email: user.email,
      ativo: true,
    },
    { onConflict: 'id' }
  )

  // Cria vínculo
  await service.from('admin_condominios').upsert(
    {
      admin_id: user.id,
      condominio_id: c.condominio_id,
      convite_aceito_em: new Date().toISOString(),
      ativo: true,
    },
    { onConflict: 'admin_id,condominio_id' }
  )

  // Marca convite como aceito
  await service
    .from('convites_admin')
    .update({ aceito_em: new Date().toISOString(), aceito_por: user.id })
    .eq('id', c.id)

  // Define condomínio ativo via app_metadata
  await service.auth.admin.updateUserById(user.id, {
    app_metadata: { ...user.app_metadata, active_condominio_id: c.condominio_id },
  })

  revalidatePath('/admin')
  return { condominioId: c.condominio_id }
}

/**
 * Admin troca o condomínio ativo. Atualiza app_metadata via service role e
 * orienta cliente a chamar refreshSession().
 */
export async function selecionarCondominio(condominioId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  if (user.user_metadata?.role === 'superadmin') {
    // Superadmin guarda em cookie
    const cookieStore = await cookies()
    cookieStore.set(ACTIVE_CONDO_COOKIE, condominioId, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })
    revalidatePath('/')
    return { needsRefresh: false }
  }

  if (user.user_metadata?.role !== 'admin') {
    throw new Error('Apenas admins multi-condomínio podem trocar de condomínio')
  }

  // Validar vínculo
  const { data: vinculo } = await supabase
    .from('admin_condominios')
    .select('condominio_id')
    .eq('admin_id', user.id)
    .eq('condominio_id', condominioId)
    .eq('ativo', true)
    .maybeSingle()
  if (!vinculo) throw new Error('Você não tem vínculo ativo com esse condomínio')

  const service = getServiceRoleClient()
  await service.auth.admin.updateUserById(user.id, {
    app_metadata: { ...user.app_metadata, active_condominio_id: condominioId },
  })

  revalidatePath('/')
  return { needsRefresh: true }
}

/**
 * Server action que recebe o ID e redireciona; usado em forms server.
 */
export async function selecionarCondominioERedirecionar(formData: FormData) {
  const condominioId = String(formData.get('condominio_id') ?? '')
  if (!condominioId) throw new Error('ID do condomínio ausente')
  await selecionarCondominio(condominioId)
  redirect('/sindico/dashboard')
}
