import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { MoradorBottomNav } from '@/components/morador/bottom-nav'

export default async function MoradorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'morador') {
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

  return (
    <div data-panel="morador" className="flex flex-col min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">CondoOS</p>
          <p className="text-sm font-semibold text-foreground">{condominio?.nome ?? 'Condomínio'}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-semibold">
            {(perfil?.nome ?? 'M').split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-lg mx-auto px-4 py-6">
          {children}
        </div>
      </main>

      <MoradorBottomNav />
    </div>
  )
}
