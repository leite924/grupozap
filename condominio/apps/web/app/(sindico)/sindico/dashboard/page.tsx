import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency } from '@condoos/utils/formatters'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Dashboard — Síndico' }

export default async function SindicoDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const condominioId = perfil.condominio_id

  const [
    { count: totalUnidades },
    { count: chamadosAbertos },
    { count: inadimplentes },
    { data: chamadosRecentes },
    { data: comunicadosRecentes },
    { data: reservasHoje },
  ] = await Promise.all([
    supabase.from('unidades').select('*', { count: 'exact', head: true }).eq('condominio_id', condominioId),
    supabase.from('chamados').select('*', { count: 'exact', head: true }).eq('condominio_id', condominioId).in('status', ['aberto', 'em_andamento']),
    supabase.from('unidades').select('*', { count: 'exact', head: true }).eq('condominio_id', condominioId).eq('inadimplente', true),
    supabase.from('chamados').select('id, titulo, status, prioridade, criado_em').eq('condominio_id', condominioId).order('criado_em', { ascending: false }).limit(5),
    supabase.from('comunicados').select('id, titulo, urgente, criado_em').eq('condominio_id', condominioId).order('criado_em', { ascending: false }).limit(3),
    supabase.from('reservas').select('id, area_id, morador_id, data_inicio, data_fim').eq('condominio_id', condominioId).gte('data_inicio', new Date().toISOString().split('T')[0] ?? '').limit(5),
  ])

  const stats = [
    { title: 'Total de Unidades', value: totalUnidades ?? 0, icon: '🏠', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Chamados em Aberto', value: chamadosAbertos ?? 0, icon: '🔧', color: 'text-orange-600', bg: 'bg-orange-50', alert: (chamadosAbertos ?? 0) > 10 },
    { title: 'Unidades Inadimplentes', value: inadimplentes ?? 0, icon: '⚠️', color: 'text-red-600', bg: 'bg-red-50', alert: (inadimplentes ?? 0) > 0 },
    { title: 'Reservas Hoje', value: reservasHoje?.length ?? 0, icon: '📅', color: 'text-green-600', bg: 'bg-green-50' },
  ]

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

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Dashboard"
        description="Visão geral do condomínio"
        action={
          <span className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} rounded-lg p-2.5`}>
                <span className="text-xl">{stat.icon}</span>
              </div>
              {stat.alert && (
                <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Atenção</span>
              )}
            </div>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chamados Recentes */}
        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Chamados Recentes</h2>
            <a href="/sindico/chamados" className="text-sm text-primary hover:underline">Ver todos →</a>
          </div>
          <div className="divide-y divide-border">
            {chamadosRecentes?.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">Nenhum chamado aberto</p>
            )}
            {chamadosRecentes?.map((chamado) => (
              <div key={chamado.id} className="flex items-start gap-3 px-6 py-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{chamado.titulo}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatRelative(chamado.criado_em)}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${prioridadeColor[chamado.prioridade] ?? ''}`}>
                    {chamado.prioridade}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[chamado.status] ?? ''}`}>
                    {chamado.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comunicados Recentes */}
        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Comunicados</h2>
            <a href="/sindico/comunicados" className="text-sm text-primary hover:underline">Ver todos →</a>
          </div>
          <div className="divide-y divide-border">
            {comunicadosRecentes?.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">Nenhum comunicado</p>
            )}
            {comunicadosRecentes?.map((c) => (
              <div key={c.id} className="flex items-start gap-3 px-6 py-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground truncate">{c.titulo}</p>
                    {c.urgente && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">Urgente</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatRelative(c.criado_em)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-border">
            <a
              href="/sindico/comunicados/novo"
              className="w-full flex items-center justify-center gap-2 h-9 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition"
            >
              + Novo Comunicado
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
