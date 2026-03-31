import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCNPJ } from '@condoos/utils/formatters'
import { formatDate } from '@condoos/utils/dates'

export const metadata = { title: 'Condomínios — Administradora' }

export default async function AdminCondominiosPage() {
  const supabase = await createClient()

  const { data: condominios } = await supabase
    .from('condominios')
    .select('*')
    .order('nome')

  const planoBadge: Record<string, string> = {
    essencial: 'bg-gray-100 text-gray-700',
    pro: 'bg-blue-100 text-blue-700',
    enterprise: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Condomínios"
        description={`${condominios?.length ?? 0} condomínios cadastrados`}
        action={
          <button className="h-10 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">
            + Novo Condomínio
          </button>
        }
      />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Nome</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">CNPJ</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Cidade</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Plano</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Criado em</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {condominios?.map(c => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-foreground">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">{c.slug}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{c.cnpj ? formatCNPJ(c.cnpj) : '—'}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{c.cidade ? `${c.cidade}, ${c.estado}` : '—'}</td>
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
                  <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(c.criado_em)}</td>
                  <td className="px-6 py-4 text-right">
                    <a href={`/admin/condominios/${c.id}`} className="text-sm text-emerald-700 hover:underline">Gerenciar</a>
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
