import { cookies } from 'next/headers'
import { createClient } from '@condoos/supabase/server'

const COOKIE_NAME = 'condoos_active_condo'

/**
 * Retorna o condomínio ativo do usuário logado.
 * - Para síndico/porteiro/morador/prestador: vem do user_metadata.condominio_id
 * - Para admin: vem do app_metadata.active_condominio_id (validado contra admin_condominios)
 * - Para superadmin: vem do cookie (ele pode operar como qualquer condomínio)
 *
 * Retorna null se admin não tem condomínio selecionado ainda.
 */
export async function getActiveCondominioId(): Promise<string | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const role = user.user_metadata?.role
  const userMetaCondo = user.user_metadata?.condominio_id as string | undefined
  const appMetaCondo = (user.app_metadata as { active_condominio_id?: string } | undefined)
    ?.active_condominio_id

  if (role === 'admin') {
    if (!appMetaCondo) return null
    // Verifica se ainda tem vínculo ativo
    const { data: vinculo } = await supabase
      .from('admin_condominios')
      .select('condominio_id')
      .eq('admin_id', user.id)
      .eq('condominio_id', appMetaCondo)
      .eq('ativo', true)
      .maybeSingle()
    if (!vinculo) return null
    return appMetaCondo
  }

  if (role === 'superadmin') {
    const cookieStore = await cookies()
    const fromCookie = cookieStore.get(COOKIE_NAME)?.value
    return fromCookie ?? userMetaCondo ?? null
  }

  return userMetaCondo ?? null
}

/**
 * Lista condomínios que o admin tem acesso.
 */
export async function listarCondominiosDoAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  if (user.user_metadata?.role === 'superadmin') {
    const { data } = await supabase
      .from('condominios')
      .select('id, nome, slug, cidade, estado, plano, logo_url, ativo')
      .eq('ativo', true)
      .order('nome')
    return data ?? []
  }

  if (user.user_metadata?.role !== 'admin') return []

  const { data } = await supabase
    .from('admin_condominios')
    .select('condominio_id, condominios(id, nome, slug, cidade, estado, plano, logo_url, ativo)')
    .eq('admin_id', user.id)
    .eq('ativo', true)

  return (
    data
      ?.map((row) => row.condominios as unknown as {
        id: string
        nome: string
        slug: string
        cidade: string | null
        estado: string | null
        plano: string
        logo_url: string | null
        ativo: boolean
      })
      .filter(Boolean) ?? []
  )
}

export const ACTIVE_CONDO_COOKIE = COOKIE_NAME
