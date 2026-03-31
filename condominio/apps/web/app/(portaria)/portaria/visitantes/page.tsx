import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Visitantes — Portaria' }

export default async function VisitantesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const { data: visitantes } = await supabase
    .from('acessos')
    .select('*')
    .eq('condominio_id', perfil.condominio_id)
    .order('entrada_em', { ascending: false })
    .limit(100)

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Histórico de Visitantes" description="Registro completo de acessos" />
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Visitante</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Entrada</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Saída</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Motivo</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visitantes?.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-sm text-muted-foreground">Nenhum registro de acesso</td></tr>
              )}
              {visitantes?.map(v => (
                <tr key={v.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-foreground">{v.visitante_nome}</p>
                    {v.visitante_doc && <p className="text-xs text-muted-foreground">{v.visitante_doc}</p>}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{formatDateTime(v.entrada_em)}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{v.saida_em ? formatDateTime(v.saida_em) : '—'}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{v.motivo ?? '—'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${v.saida_em ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'}`}>
                      {v.saida_em ? 'Saiu' : 'Presente'}
                    </span>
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
