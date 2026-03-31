import { createClient } from '@condoos/supabase/server'
import { formatCurrency } from '@condoos/utils/formatters'
import { formatDate } from '@condoos/utils/dates'

export const metadata = { title: 'Boletos — Morador' }

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pendente: { label: 'Pendente', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  pago: { label: 'Pago', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  vencido: { label: 'Vencido', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
  cancelado: { label: 'Cancelado', color: 'text-gray-700', bg: 'bg-gray-50 border-gray-200' },
}

export default async function BoletoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  // Get user's unit
  const { data: unidade } = await supabase
    .from('unidades')
    .select('id')
    .eq('morador_id', user.id)
    .single()

  const { data: cobrancas } = await supabase
    .from('cobrancas')
    .select('*')
    .eq('condominio_id', perfil.condominio_id)
    .eq('unidade_id', unidade?.id ?? '')
    .order('vencimento', { ascending: false })

  return (
    <div className="animate-fadeIn space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Meus Boletos</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Histórico de cobranças do condomínio</p>
      </div>

      {cobrancas?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <div className="text-4xl mb-3">💰</div>
          <p>Nenhuma cobrança encontrada</p>
        </div>
      )}

      <div className="space-y-3">
        {cobrancas?.map(c => {
          const config = statusConfig[c.status] ?? statusConfig.pendente
          return (
            <div key={c.id} className={`border rounded-xl p-4 ${config.bg}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-foreground">{c.descricao}</p>
                  <p className="text-sm text-muted-foreground">Vence em {formatDate(c.vencimento)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-foreground">{formatCurrency(c.valor)}</p>
                  <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>
                </div>
              </div>

              {c.status !== 'pago' && c.status !== 'cancelado' && (
                <div className="flex gap-2 mt-3">
                  {c.boleto_url && (
                    <a href={c.boleto_url} target="_blank" rel="noopener noreferrer"
                      className="flex-1 h-10 flex items-center justify-center rounded-lg border border-current text-sm font-semibold text-purple-700 hover:bg-purple-50 transition">
                      📄 Baixar Boleto
                    </a>
                  )}
                  {c.pix_copia_cola && (
                    <button
                      onClick={() => navigator.clipboard.writeText(c.pix_copia_cola ?? '')}
                      className="flex-1 h-10 flex items-center justify-center rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition"
                    >
                      ⚡ Copiar Pix
                    </button>
                  )}
                </div>
              )}

              {c.pago_em && (
                <p className="text-xs text-green-700 mt-2">✓ Pago em {formatDate(c.pago_em)}</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
