import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCurrency } from '@condoos/utils/formatters'

export const metadata = { title: 'Relatórios — Administradora' }

export default async function RelatoriosPage() {
  const supabase = await createClient()

  const { data: condominios } = await supabase
    .from('condominios')
    .select('id, nome')
    .eq('ativo', true)
    .order('nome')

  const relatorios = [
    { id: 'inadimplencia', title: 'Inadimplência por Condomínio', icon: '⚠️', desc: 'Unidades com pagamentos em atraso' },
    { id: 'chamados', title: 'Chamados por Período', icon: '🔧', desc: 'Volume e status de chamados' },
    { id: 'financeiro', title: 'Demonstrativo Financeiro', icon: '💰', desc: 'Receitas e despesas consolidadas' },
    { id: 'ocupacao', title: 'Ocupação de Unidades', icon: '🏠', desc: 'Unidades ocupadas, vagas e inadimplentes' },
    { id: 'reservas', title: 'Uso de Áreas Comuns', icon: '📅', desc: 'Frequência de reservas por área' },
  ]

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Relatórios" description="Análises consolidadas dos condomínios" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {relatorios.map(r => (
          <button key={r.id} className="bg-card rounded-xl border border-border p-5 text-left hover:border-emerald-300 hover:shadow-md transition group">
            <div className="text-3xl mb-3">{r.icon}</div>
            <h3 className="font-semibold text-foreground group-hover:text-emerald-700 transition">{r.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
            <p className="text-xs text-emerald-700 mt-3 font-medium">Gerar relatório →</p>
          </button>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Filtros</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Condomínio</label>
            <select className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600">
              <option value="">Todos os condomínios</option>
              {condominios?.map(c => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Período Início</label>
            <input type="date" className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Período Fim</label>
            <input type="date" className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button className="h-10 px-6 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">
            Gerar Relatório
          </button>
          <button className="h-10 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition">
            Exportar PDF
          </button>
        </div>
      </div>
    </div>
  )
}
