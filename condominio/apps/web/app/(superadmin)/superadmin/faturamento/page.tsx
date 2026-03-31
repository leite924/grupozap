import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency } from '@condoos/utils/formatters'

export const metadata = { title: 'Faturamento — Super Admin' }

export default async function FaturamentoPage() {
  const supabase = await createClient()

  const { data: condominios } = await supabase.from('condominios').select('plano, ativo').eq('ativo', true)

  const planoPreco: Record<string, number> = { essencial: 199, pro: 399, enterprise: 799 }

  const mrr = condominios?.reduce((sum, c) => sum + (planoPreco[c.plano] ?? 0), 0) ?? 0
  const totalEssencial = condominios?.filter(c => c.plano === 'essencial').length ?? 0
  const totalPro = condominios?.filter(c => c.plano === 'pro').length ?? 0
  const totalEnterprise = condominios?.filter(c => c.plano === 'enterprise').length ?? 0

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Faturamento SaaS" description="Métricas de receita da plataforma" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">MRR</p>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(mrr)}</p>
          <p className="text-xs text-muted-foreground mt-1">Receita mensal recorrente</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">ARR</p>
          <p className="text-3xl font-bold text-foreground">{formatCurrency(mrr * 12)}</p>
          <p className="text-xs text-muted-foreground mt-1">Receita anual recorrente</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Clientes Ativos</p>
          <p className="text-3xl font-bold text-foreground">{condominios?.length ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">Condomínios pagantes</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">ARPU</p>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency((condominios?.length ?? 0) > 0 ? mrr / (condominios?.length ?? 1) : 0)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Receita média por cliente</p>
        </div>
      </div>

      {/* Planos breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { plano: 'Essencial', count: totalEssencial, preco: 199, color: 'border-gray-200 bg-gray-50' },
          { plano: 'Pro', count: totalPro, preco: 399, color: 'border-blue-200 bg-blue-50' },
          { plano: 'Enterprise', count: totalEnterprise, preco: 799, color: 'border-purple-200 bg-purple-50' },
        ].map(p => (
          <div key={p.plano} className={`rounded-xl border p-5 ${p.color}`}>
            <p className="font-semibold text-foreground mb-1">{p.plano}</p>
            <p className="text-2xl font-bold text-foreground">{p.count} clientes</p>
            <p className="text-sm text-muted-foreground mt-1">{formatCurrency(p.preco * p.count)}/mês</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(p.preco)}/cliente</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Próximas Cobranças</h2>
        <p className="text-sm text-muted-foreground">Integração com Stripe para gestão de assinaturas disponível no plano Enterprise.</p>
      </div>
    </div>
  )
}
