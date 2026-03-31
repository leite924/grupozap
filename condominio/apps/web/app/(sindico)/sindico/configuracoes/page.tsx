import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCNPJ } from '@condoos/utils/formatters'

export const metadata = { title: 'Configurações — Síndico' }

export default async function ConfiguracoesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const { data: condo } = await supabase.from('condominios').select('*').eq('id', perfil.condominio_id).single()

  const planoInfo: Record<string, { label: string; features: string[] }> = {
    essencial: {
      label: 'Essencial — R$ 199/mês',
      features: ['Até 50 unidades', 'Chamados básicos', 'Comunicados', 'Portaria digital'],
    },
    pro: {
      label: 'Pro — R$ 399/mês',
      features: ['Unidades ilimitadas', 'Financeiro + Asaas', 'Reservas de áreas', 'Prestadores', 'Relatórios'],
    },
    enterprise: {
      label: 'Enterprise — R$ 799/mês',
      features: ['Tudo do Pro', 'Multi-administradora', 'API access', 'SLA garantido', 'Suporte prioritário'],
    },
  }

  const plano = planoInfo[condo?.plano ?? 'essencial']

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader title="Configurações" description="Configurações do condomínio" />

      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Dados do Condomínio</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Nome</label>
            <input defaultValue={condo?.nome} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">CNPJ</label>
            <input defaultValue={condo?.cnpj ? formatCNPJ(condo.cnpj) : ''} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Endereço</label>
            <input defaultValue={condo?.endereco ?? ''} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Cidade / Estado</label>
            <input defaultValue={condo?.cidade ? `${condo.cidade}, ${condo.estado}` : ''} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        </div>
        <button className="mt-4 h-10 px-6 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
          Salvar Alterações
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-semibold text-foreground mb-1">Plano Atual</h2>
            <p className="text-lg font-bold text-primary">{plano.label}</p>
          </div>
          <button className="h-9 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition">
            Alterar Plano
          </button>
        </div>
        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {plano.features.map(f => (
            <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="text-green-600">✓</span> {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
