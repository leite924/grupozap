import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDate } from '@condoos/utils/dates'

export const metadata = { title: 'Contratos — Administradora' }

export default async function ContratosPage() {
  const supabase = await createClient()

  const { data: condominios } = await supabase
    .from('condominios')
    .select('id, nome, plano, criado_em, ativo')
    .order('nome')

  const planoPreco: Record<string, number> = {
    essencial: 199,
    pro: 399,
    enterprise: 799,
  }

  const planoBadge: Record<string, string> = {
    essencial: 'bg-gray-100 text-gray-700',
    pro: 'bg-blue-100 text-blue-700',
    enterprise: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Contratos"
        description="Gestão de contratos e planos SaaS"
        action={
          <button className="h-10 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">
            + Novo Contrato
          </button>
        }
      />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Condomínio</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Plano</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Mensalidade</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Desde</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {condominios?.map(c => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{c.nome}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${planoBadge[c.plano] ?? ''}`}>
                      {c.plano}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground text-right">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(planoPreco[c.plano] ?? 0)}/mês
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(c.criado_em)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {c.ativo ? 'Ativo' : 'Suspenso'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-sm text-emerald-700 hover:underline">Editar</button>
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
