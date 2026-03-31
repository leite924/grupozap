import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency } from '@condoos/utils/formatters'

export const metadata = { title: 'Dashboard — Administradora' }

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: totalCondominios },
    { count: totalMoradores },
    { data: condominios },
  ] = await Promise.all([
    supabase.from('condominios').select('*', { count: 'exact', head: true }).eq('ativo', true),
    supabase.from('perfis').select('*', { count: 'exact', head: true }).eq('role', 'morador').eq('ativo', true),
    supabase.from('condominios').select('id, nome, plano, slug').eq('ativo', true).order('nome').limit(10),
  ])

  const stats = [
    { title: 'Condomínios Gerenciados', value: totalCondominios ?? 0, icon: '🏢', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Total de Moradores', value: totalMoradores ?? 0, icon: '👥', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Receita Estimada', value: formatCurrency((totalCondominios ?? 0) * 299), icon: '💰', color: 'text-green-600', bg: 'bg-green-50' },
    { title: 'Contratos Ativos', value: totalCondominios ?? 0, icon: '📋', color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  const planoBadge: Record<string, string> = {
    essencial: 'bg-gray-100 text-gray-700',
    pro: 'bg-blue-100 text-blue-700',
    enterprise: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Dashboard" description="Visão consolidada de todos os condomínios" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(stat => (
          <div key={stat.title} className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <div className={`${stat.bg} rounded-lg p-2.5 w-fit mb-4`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Condomínios Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Condomínios</h2>
          <a href="/admin/condominios" className="text-sm text-emerald-700 hover:underline">Ver todos →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Condomínio</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Plano</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {condominios?.map(c => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-foreground">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">{c.slug}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${planoBadge[c.plano] ?? ''}`}>
                      {c.plano}
                    </span>
                  </td>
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
