import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Chamados — Prestador' }

const prioridadeColor: Record<string, string> = {
  urgente: 'bg-red-100 text-red-700',
  alta: 'bg-orange-100 text-orange-700',
  media: 'bg-yellow-100 text-yellow-700',
  baixa: 'bg-gray-100 text-gray-700',
}

export default async function PrestadorChamadosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: chamados } = await supabase
    .from('chamados')
    .select('*, condominios(nome), perfis(nome)')
    .eq('prestador_id', user.id)
    .order('criado_em', { ascending: false })

  const abertos = chamados?.filter(c => c.status === 'aberto').length ?? 0
  const emAndamento = chamados?.filter(c => c.status === 'em_andamento').length ?? 0

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Meus Chamados" description="Serviços atribuídos a você" />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
          <p className="text-2xl font-bold text-amber-700">{abertos}</p>
          <p className="text-sm text-amber-600">Aguardando início</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
          <p className="text-2xl font-bold text-yellow-700">{emAndamento}</p>
          <p className="text-sm text-yellow-600">Em andamento</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-4">
          <p className="text-2xl font-bold text-green-700">{chamados?.filter(c => c.status === 'resolvido').length ?? 0}</p>
          <p className="text-sm text-green-600">Concluídos</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="divide-y divide-border">
          {chamados?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <div className="text-4xl mb-3">🔧</div>
              Nenhum chamado atribuído a você
            </div>
          )}
          {chamados?.map(chamado => (
            <div key={chamado.id} className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{chamado.titulo}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {(chamado.condominios as { nome: string } | null)?.nome} • Solicitado por {(chamado.perfis as { nome: string } | null)?.nome}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ml-3 flex-shrink-0 ${prioridadeColor[chamado.prioridade] ?? ''}`}>
                  {chamado.prioridade}
                </span>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{chamado.descricao}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{formatRelative(chamado.criado_em)}</span>
                <div className="flex gap-2">
                  {chamado.status === 'aberto' && (
                    <button className="text-xs px-3 py-1.5 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700 transition">
                      Iniciar Atendimento
                    </button>
                  )}
                  {chamado.status === 'em_andamento' && (
                    <button className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition">
                      Marcar como Concluído
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
