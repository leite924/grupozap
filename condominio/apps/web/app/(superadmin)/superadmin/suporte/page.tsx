import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Suporte — Super Admin' }

export default async function SuportePage() {
  const supabase = await createClient()

  // Show recent activity across all condominios as support tickets
  const { data: chamadosRecentes } = await supabase
    .from('chamados')
    .select('*, condominios(nome), perfis(nome)')
    .eq('status', 'aberto')
    .eq('prioridade', 'urgente')
    .order('criado_em', { ascending: false })
    .limit(20)

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Suporte" description="Chamados urgentes que precisam de atenção" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
          <p className="text-2xl font-bold text-red-700">{chamadosRecentes?.length ?? 0}</p>
          <p className="text-sm text-red-600">Chamados Urgentes</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-2xl font-bold text-foreground">0</p>
          <p className="text-sm text-muted-foreground">Tickets em aberto</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-2xl font-bold text-foreground">0</p>
          <p className="text-sm text-muted-foreground">Tempo médio resposta</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">🚨 Chamados Urgentes na Plataforma</h2>
        </div>
        <div className="divide-y divide-border">
          {chamadosRecentes?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <div className="text-4xl mb-3">✅</div>
              Nenhum chamado urgente no momento
            </div>
          )}
          {chamadosRecentes?.map(c => (
            <div key={c.id} className="px-6 py-4">
              <div className="flex items-start justify-between mb-1">
                <p className="font-semibold text-foreground text-sm">{c.titulo}</p>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium ml-2 flex-shrink-0">
                  Urgente
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-1">
                {(c.condominios as { nome: string } | null)?.nome} • {(c.perfis as { nome: string } | null)?.nome}
              </p>
              <p className="text-xs text-muted-foreground">{formatRelative(c.criado_em)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
