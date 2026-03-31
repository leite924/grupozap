import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCNPJ, formatUnidade } from '@condoos/utils/formatters'
import { formatDate, formatRelative } from '@condoos/utils/dates'

export const metadata = { title: 'Condomínios — Super Admin' }

export default async function SuperAdminCondominiosPage() {
  const supabase = await createClient()

  const { data: condominios, count } = await supabase
    .from('condominios')
    .select('*', { count: 'exact' })
    .order('criado_em', { ascending: false })

  const planoBadge: Record<string, string> = {
    essencial: 'bg-gray-100 text-gray-700',
    pro: 'bg-blue-100 text-blue-700',
    enterprise: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Todos os Condomínios"
        description={`${count ?? 0} condomínios na plataforma`}
        action={
          <button className="h-10 px-4 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition">
            + Onboarding
          </button>
        }
      />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <input type="search" placeholder="Buscar por nome, CNPJ ou slug..." className="w-full sm:w-80 h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-gray-900" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Condomínio</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">CNPJ</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Plano</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Criado</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {condominios?.map(c => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-foreground">{c.nome}</p>
                    <p className="text-xs text-muted-foreground font-mono">{c.slug}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground font-mono">{c.cnpj ? formatCNPJ(c.cnpj) : '—'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${planoBadge[c.plano] ?? ''}`}>
                      {c.plano}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {c.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{formatRelative(c.criado_em)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <button className="text-xs px-3 py-1.5 rounded border border-border hover:bg-muted transition">Detalhes</button>
                      <button className={`text-xs px-3 py-1.5 rounded font-medium transition ${c.ativo ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                        {c.ativo ? 'Suspender' : 'Ativar'}
                      </button>
                    </div>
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
