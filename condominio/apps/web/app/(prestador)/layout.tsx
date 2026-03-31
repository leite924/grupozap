import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'

export default async function PrestadorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'prestador') {
    redirect('/login')
  }

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome, condominio_id')
    .eq('id', user.id)
    .single()

  const userName = perfil?.nome ?? 'Prestador'
  const initials = userName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  return (
    <div data-panel="prestador" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="prestador"
        title="Painel Prestador"
        userName={userName}
        condominioNome="Serviços"
        avatarInitials={initials}
        primaryColor="#b45309"
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
