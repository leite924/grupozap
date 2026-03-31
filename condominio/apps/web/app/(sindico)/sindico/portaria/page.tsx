import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Portaria — Síndico' }

export default async function SindicoPortariaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const today = new Date().toISOString().split('T')[0]

  const [{ data: acessosHoje }, { data: encomendas }] = await Promise.all([
    supabase.from('acessos').select('*').eq('condominio_id', perfil.condominio_id).gte('entrada_em', today + 'T00:00:00').order('entrada_em', { ascending: false }),
    supabase.from('encomendas').select('*, unidades(bloco, numero)').eq('condominio_id', perfil.condominio_id).eq('status', 'aguardando').order('recebida_em', { ascending: false }),
  ])

  const dentroAgora = acessosHoje?.filter(a => !a.saida_em).length ?? 0

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Portaria" description="Visão geral do controle de acesso" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <p className="text-2xl font-bold text-blue-700">{dentroAgora}</p>
          <p className="text-sm text-blue-600">Pessoas no condomínio agora</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-2xl font-bold text-foreground">{acessosHoje?.length ?? 0}</p>
          <p className="text-sm text-muted-foreground">Entradas hoje</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
          <p className="text-2xl font-bold text-orange-700">{encomendas?.length ?? 0}</p>
          <p className="text-sm text-orange-600">Encomendas aguardando</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Últimas Entradas</h2>
          </div>
          <div className="divide-y divide-border">
            {acessosHoje?.slice(0, 8).map(a => (
              <div key={a.id} className="flex items-center gap-3 px-6 py-3">
                <div className={`h-2 w-2 rounded-full flex-shrink-0 ${a.saida_em ? 'bg-gray-400' : 'bg-green-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{a.visitante_nome}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(a.entrada_em)}</p>
                </div>
              </div>
            ))}
            {acessosHoje?.length === 0 && (
              <p className="text-center text-muted-foreground py-6 text-sm">Nenhuma entrada hoje</p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Encomendas Aguardando</h2>
          </div>
          <div className="divide-y divide-border">
            {encomendas?.map(e => (
              <div key={e.id} className="flex items-center gap-3 px-6 py-3">
                <span className="text-xl">📦</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{e.remetente}</p>
                  <p className="text-xs text-muted-foreground">
                    {(e.unidades as { bloco: string | null; numero: string } | null)?.bloco ? `Bl. ${(e.unidades as { bloco: string | null; numero: string } | null)!.bloco} / ` : ''}Ap. {(e.unidades as { bloco: string | null; numero: string } | null)?.numero}
                  </p>
                </div>
              </div>
            ))}
            {encomendas?.length === 0 && (
              <p className="text-center text-muted-foreground py-6 text-sm">Nenhuma encomenda aguardando</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
