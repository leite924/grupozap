import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Chamados — Síndico' }

const prioridadeColor: Record<string, string> = {
  urgente: 'bg-red-100 text-red-700',
  alta: 'bg-orange-100 text-orange-700',
  media: 'bg-yellow-100 text-yellow-700',
  baixa: 'bg-gray-100 text-gray-700',
}

const statusColor: Record<string, string> = {
  aberto: 'bg-blue-100 text-blue-700',
  em_andamento: 'bg-yellow-100 text-yellow-700',
  resolvido: 'bg-green-100 text-green-700',
  cancelado: 'bg-gray-100 text-gray-700',
}

const categoriaIcon: Record<string, string> = {
  eletrico: '⚡',
  hidraulico: '💧',
  estrutural: '🏗️',
  limpeza: '🧹',
  seguranca: '🔒',
  outros: '📋',
}

export default async function ChamadosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const { data: chamados } = await supabase
    .from('chamados')
    .select('*, perfis(nome)')
    .eq('condominio_id', perfil.condominio_id)
    .order('criado_em', { ascending: false })

  const abertos = chamados?.filter(c => c.status === 'aberto').length ?? 0
  const emAndamento = chamados?.filter(c => c.status === 'em_andamento').length ?? 0
  const resolvidos = chamados?.filter(c => c.status === 'resolvido').length ?? 0

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Chamados"
        description="Solicitações de manutenção e serviços"
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <p className="text-2xl font-bold text-blue-700">{abertos}</p>
          <p className="text-sm text-blue-600">Abertos</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
          <p className="text-2xl font-bold text-yellow-700">{emAndamento}</p>
          <p className="text-sm text-yellow-600">Em Andamento</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <p className="text-2xl font-bold text-green-700">{resolvidos}</p>
          <p className="text-sm text-green-600">Resolvidos</p>
        </div>
      </div>

      {/* Chamados List */}
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <div className="flex gap-2">
            {['Todos', 'Urgente', 'Abertos', 'Em Andamento', 'Resolvidos'].map((f) => (
              <button key={f} className="h-8 px-3 rounded-lg text-xs font-medium border border-border hover:bg-muted transition first:bg-primary first:text-white first:border-primary">
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {chamados?.length === 0 && (
            <p className="text-center text-muted-foreground py-12 text-sm">Nenhum chamado encontrado</p>
          )}
          {chamados?.map((chamado) => (
            <div key={chamado.id} className="flex items-start gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
              <div className="text-2xl flex-shrink-0 mt-0.5">
                {categoriaIcon[chamado.categoria] ?? '📋'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-foreground">{chamado.titulo}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${prioridadeColor[chamado.prioridade] ?? ''}`}>
                    {chamado.prioridade}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{chamado.descricao}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-muted-foreground">
                    Por {(chamado.perfis as { nome: string } | null)?.nome ?? 'Morador'}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{formatRelative(chamado.criado_em)}</span>
                </div>
              </div>
              <div className="flex-shrink-0">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[chamado.status] ?? ''}`}>
                  {chamado.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
