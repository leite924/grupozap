import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Agenda — Prestador' }

export default async function AgendaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: chamados } = await supabase
    .from('chamados')
    .select('*, condominios(nome)')
    .eq('prestador_id', user.id)
    .eq('status', 'em_andamento')
    .order('atualizado_em', { ascending: false })

  const hoje = new Date().toISOString().split('T')[0]

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Agenda de Serviços" description="Seus serviços agendados" />

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
        <p className="text-sm font-semibold text-amber-800">
          📅 {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <p className="text-xs text-amber-600 mt-1">{chamados?.length ?? 0} serviços em andamento</p>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Serviços Em Andamento</h2>
        </div>
        <div className="divide-y divide-border">
          {chamados?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <div className="text-4xl mb-3">✅</div>
              Nenhum serviço em andamento
            </div>
          )}
          {chamados?.map(c => (
            <div key={c.id} className="px-6 py-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-foreground">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{(c.condominios as { nome: string } | null)?.nome}</p>
                </div>
                <span className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full font-medium">
                  Em andamento
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{c.descricao}</p>
              <div className="flex gap-2">
                <button className="h-9 px-4 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition">
                  ✓ Concluir Serviço
                </button>
                <button className="h-9 px-4 rounded-lg border border-border text-xs font-medium hover:bg-muted transition">
                  📸 Adicionar Foto
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
