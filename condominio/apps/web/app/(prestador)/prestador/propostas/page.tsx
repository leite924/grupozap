import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency } from '@condoos/utils/formatters'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Propostas — Prestador' }

export default async function PropostasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: propostas } = await supabase
    .from('propostas')
    .select('*, chamados(titulo, condominio_id, condominios(nome))')
    .eq('prestador_id', user.id)
    .order('criado_em', { ascending: false })

  const statusColor: Record<string, string> = {
    pendente: 'bg-yellow-100 text-yellow-700',
    aceita: 'bg-green-100 text-green-700',
    recusada: 'bg-red-100 text-red-700',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Minhas Propostas" description="Propostas enviadas para chamados" />

      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="divide-y divide-border">
          {propostas?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <div className="text-4xl mb-3">📝</div>
              Nenhuma proposta enviada ainda
            </div>
          )}
          {propostas?.map(p => (
            <div key={p.id} className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-foreground">{(p.chamados as { titulo: string; condominios: { nome: string } | null } | null)?.titulo ?? 'Chamado'}</p>
                  <p className="text-xs text-muted-foreground">{(p.chamados as { titulo: string; condominios: { nome: string } | null } | null)?.condominios?.nome}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[p.status] ?? ''}`}>
                  {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{p.descricao}</p>
              <div className="flex items-center justify-between text-sm">
                <div className="flex gap-4">
                  <span className="font-semibold text-foreground">{formatCurrency(p.valor)}</span>
                  <span className="text-muted-foreground">Prazo: {p.prazo_dias} dias</span>
                </div>
                <span className="text-xs text-muted-foreground">{formatRelative(p.criado_em)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
