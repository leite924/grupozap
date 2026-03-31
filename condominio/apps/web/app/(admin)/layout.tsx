import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !['admin', 'superadmin'].includes(user.user_metadata?.role)) {
    redirect('/login')
  }

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome')
    .eq('id', user.id)
    .single()

  const userName = perfil?.nome ?? 'Administradora'
  const initials = userName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  return (
    <div data-panel="admin" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="admin"
        title="Administradora"
        userName={userName}
        condominioNome="Multi-condomínio"
        avatarInitials={initials}
        primaryColor="#065f46"
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
