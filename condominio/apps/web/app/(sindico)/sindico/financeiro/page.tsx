import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency, formatUnidade } from '@condoos/utils/formatters'
import { formatDate } from '@condoos/utils/dates'

export const metadata = { title: 'Financeiro — Síndico' }

export default async function FinanceiroPage() {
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

  const { data: cobrancas } = await supabase
    .from('cobrancas')
    .select('*, unidades(bloco, numero)')
    .eq('condominio_id', condominioId)
    .order('vencimento', { ascending: false })
    .limit(50)

  const totalRecebido = cobrancas?.filter(c => c.status === 'pago').reduce((s, c) => s + c.valor, 0) ?? 0
  const totalPendente = cobrancas?.filter(c => c.status === 'pendente').reduce((s, c) => s + c.valor, 0) ?? 0
  const totalVencido = cobrancas?.filter(c => c.status === 'vencido').reduce((s, c) => s + c.valor, 0) ?? 0

  const statusColor: Record<string, string> = {
    pendente: 'bg-yellow-100 text-yellow-700',
    pago: 'bg-green-100 text-green-700',
    vencido: 'bg-red-100 text-red-700',
    cancelado: 'bg-gray-100 text-gray-700',
  }

  const statusLabel: Record<string, string> = {
    pendente: 'Pendente',
    pago: 'Pago',
    vencido: 'Vencido',
    cancelado: 'Cancelado',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Financeiro"
        description="Controle de cobranças e inadimplência"
        action={
          <button className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
            + Gerar Cobranças
          </button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground mb-1">Total Recebido</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRecebido)}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground mb-1">A Receber</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalPendente)}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground mb-1">Em Atraso</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalVencido)}</p>
        </div>
      </div>

      {/* Cobranças Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Cobranças</h2>
          <div className="flex gap-2">
            <select className="h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Todos os status</option>
              <option value="pendente">Pendente</option>
              <option value="pago">Pago</option>
              <option value="vencido">Vencido</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Unidade</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Descrição</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vencimento</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valor</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {cobrancas?.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted-foreground py-12 text-sm">
                    Nenhuma cobrança cadastrada
                  </td>
                </tr>
              )}
              {cobrancas?.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">
                    {formatUnidade((c.unidades as { bloco: string | null; numero: string } | null)?.bloco ?? null, (c.unidades as { bloco: string | null; numero: string } | null)?.numero ?? '—')}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{c.descricao}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(c.vencimento)}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground text-right">{formatCurrency(c.valor)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[c.status] ?? ''}`}>
                      {statusLabel[c.status] ?? c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {c.boleto_url && (
                      <a href={c.boleto_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">
                        Boleto
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
