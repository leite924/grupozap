import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'

export default async function PortariaLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'porteiro') {
    redirect('/login')
  }

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome, condominio_id')
    .eq('id', user.id)
    .single()

  const { data: condominio } = await supabase
    .from('condominios')
    .select('nome')
    .eq('id', perfil?.condominio_id ?? '')
    .single()

  const userName = perfil?.nome ?? 'Porteiro'
  const initials = userName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  return (
    <div data-panel="portaria" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="portaria"
        title="Painel Portaria"
        userName={userName}
        condominioNome={condominio?.nome ?? 'Condomínio'}
        avatarInitials={initials}
        primaryColor="#0891b2"
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
