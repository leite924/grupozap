import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'
import { CondominioSwitcher } from '@/components/admin/condominio-switcher'
import { listarCondominiosDoAdmin, getActiveCondominioId } from '@/lib/active-condominio'

export default async function SindicoLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const role = user?.user_metadata?.role
  if (!user || !['sindico', 'admin', 'superadmin'].includes(role)) {
    redirect('/login')
  }

  // Admin/superadmin precisam de condomínio ativo
  if (role === 'admin' || role === 'superadmin') {
    const activeId = await getActiveCondominioId()
    if (!activeId) redirect('/admin/condominios')
  }

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome, condominio_id')
    .eq('id', user.id)
    .single()

  // Para admin: condomínio ativo vem do JWT; para síndico: vem do perfil
  const activeId =
    role === 'admin' || role === 'superadmin'
      ? await getActiveCondominioId()
      : (perfil as { condominio_id: string } | null)?.condominio_id

  const { data: condominio } = activeId
    ? await supabase.from('condominios').select('nome').eq('id', activeId).single()
    : { data: null }

  const userName = (perfil as { nome: string } | null)?.nome ?? user.email ?? 'Usuário'
  const initials = userName.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()

  // Switcher só pra admin/superadmin
  const switcherEl =
    role === 'admin' || role === 'superadmin' ? (
      <CondominioSwitcher condominios={await listarCondominiosDoAdmin()} activeId={activeId ?? null} />
    ) : null

  return (
    <div data-panel="sindico" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="sindico"
        title={role === 'admin' ? 'Administradora' : 'Painel Síndico'}
        userName={userName}
        condominioNome={(condominio as { nome: string } | null)?.nome ?? 'Meu Condomínio'}
        avatarInitials={initials}
        primaryColor={role === 'admin' ? '#065f46' : '#1a56db'}
        switcher={switcherEl}
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">{children}</div>
      </main>
    </div>
  )
}
