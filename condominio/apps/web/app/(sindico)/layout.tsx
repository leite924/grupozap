import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'

export default async function SindicoLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'sindico') {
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

  const userName = perfil?.nome ?? user.email ?? 'Síndico'
  const initials = userName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  return (
    <div data-panel="sindico" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="sindico"
        title="Painel Síndico"
        userName={userName}
        condominioNome={condominio?.nome ?? 'Meu Condomínio'}
        avatarInitials={initials}
        primaryColor="#1a56db"
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
