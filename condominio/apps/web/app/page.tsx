import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const role = user.user_metadata?.role as string

  const roleRedirects: Record<string, string> = {
    sindico: '/sindico/dashboard',
    porteiro: '/portaria/acesso',
    morador: '/morador/inicio',
    prestador: '/prestador/chamados',
    admin: '/admin/dashboard',
    superadmin: '/superadmin/condominios',
  }

  redirect(roleRedirects[role] ?? '/login')
}
