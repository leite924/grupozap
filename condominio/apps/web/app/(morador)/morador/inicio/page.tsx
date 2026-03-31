import { createClient } from '@condoos/supabase/server'
import { formatCurrency } from '@condoos/utils/formatters'
import { formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Início — Morador' }

export default async function MoradorInicioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome, condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const [
    { data: cobrancasVencendo },
    { data: chamadosMeus },
    { data: comunicados },
    { data: encomendas },
  ] = await Promise.all([
    supabase.from('cobrancas').select('*').eq('condominio_id', perfil.condominio_id).in('status', ['pendente', 'vencido']).order('vencimento').limit(1),
    supabase.from('chamados').select('*').eq('solicitante_id', user.id).in('status', ['aberto', 'em_andamento']).order('criado_em', { ascending: false }).limit(3),
    supabase.from('comunicados').select('*').eq('condominio_id', perfil.condominio_id).order('criado_em', { ascending: false }).limit(3),
    supabase.from('encomendas').select('*').eq('condominio_id', perfil.condominio_id).eq('status', 'aguardando').limit(5),
  ])

  const firstName = perfil?.nome.split(' ')[0] ?? 'Morador'
  const proximaCobranca = cobrancasVencendo?.[0]

  return (
    <div className="animate-fadeIn space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Olá, {firstName}! 👋</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Aqui está o resumo do seu condomínio</p>
      </div>

      {/* Next billing */}
      {proximaCobranca && (
        <div className={`rounded-xl p-5 ${proximaCobranca.status === 'vencido' ? 'bg-red-500 text-white' : 'bg-purple-600 text-white'}`}>
          <p className="text-sm opacity-80 mb-1">
            {proximaCobranca.status === 'vencido' ? '⚠️ Cobrança Vencida' : '📋 Próxima Cobrança'}
          </p>
          <p className="text-3xl font-bold">{formatCurrency(proximaCobranca.valor)}</p>
          <p className="text-sm opacity-80 mt-1">{proximaCobranca.descricao}</p>
          <a
            href="/morador/boleto"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold underline opacity-90 hover:opacity-100"
          >
            Ver boleto →
          </a>
        </div>
      )}

      {/* Encomendas alert */}
      {(encomendas?.length ?? 0) > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">📦</span>
          <div>
            <p className="text-sm font-semibold text-orange-800">
              {(encomendas?.length ?? 0)} encomenda{(encomendas?.length ?? 0) > 1 ? 's' : ''} aguardando na portaria
            </p>
            <p className="text-xs text-orange-600">Retire na portaria com seu documento</p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <p className="text-sm font-semibold text-foreground mb-3">Ações Rápidas</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Abrir Chamado', icon: '🔧', href: '/morador/chamados/novo', color: 'bg-blue-50 border-blue-100' },
            { label: 'Reservar Área', icon: '📅', href: '/morador/reservas/nova', color: 'bg-green-50 border-green-100' },
            { label: 'Pré-autorizar Visita', icon: '👤', href: '/morador/visitantes/novo', color: 'bg-purple-50 border-purple-100' },
            { label: 'Ver Documentos', icon: '📁', href: '/morador/documentos', color: 'bg-gray-50 border-gray-100' },
          ].map(action => (
            <a key={action.href} href={action.href} className={`${action.color} border rounded-xl p-4 flex flex-col gap-2 hover:opacity-80 transition`}>
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-foreground">{action.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Comunicados */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-foreground">Comunicados</p>
          <a href="#" className="text-xs text-purple-600">Ver todos</a>
        </div>
        <div className="space-y-2">
          {comunicados?.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhum comunicado recente</p>
          )}
          {comunicados?.map(c => (
            <div key={c.id} className={`bg-card border rounded-xl p-4 ${c.urgente ? 'border-red-300' : 'border-border'}`}>
              {c.urgente && <span className="text-xs font-semibold text-red-600 block mb-1">🚨 URGENTE</span>}
              <p className="text-sm font-medium text-foreground">{c.titulo}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.conteudo}</p>
              <p className="text-xs text-muted-foreground mt-2">{formatRelative(c.criado_em)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Meus Chamados */}
      {(chamadosMeus?.length ?? 0) > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground">Meus Chamados Abertos</p>
            <a href="/morador/chamados" className="text-xs text-purple-600">Ver todos</a>
          </div>
          <div className="space-y-2">
            {chamadosMeus?.map(c => (
              <div key={c.id} className="bg-card border border-border rounded-xl p-4">
                <p className="text-sm font-medium text-foreground">{c.titulo}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-muted-foreground">{formatRelative(c.criado_em)}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'aberto' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {c.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
