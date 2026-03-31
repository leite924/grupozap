import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatPhone, formatUnidade } from '@condoos/utils/formatters'

export const metadata = { title: 'Moradores — Síndico' }

export default async function MoradoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const { data: moradores } = await supabase
    .from('perfis')
    .select('*, unidades!unidades_morador_id_fkey(bloco, numero, inadimplente)')
    .eq('condominio_id', perfil.condominio_id)
    .eq('role', 'morador')
    .order('nome')

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Moradores"
        description={`${moradores?.length ?? 0} moradores cadastrados`}
        action={
          <button className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
            + Convidar Morador
          </button>
        }
      />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <input
            type="search"
            placeholder="Buscar morador..."
            className="w-full sm:w-72 h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nome</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Unidade</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Telefone</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Financeiro</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {moradores?.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                    Nenhum morador cadastrado
                  </td>
                </tr>
              )}
              {moradores?.map((m) => {
                const unidade = (m.unidades as { bloco: string | null; numero: string; inadimplente: boolean } | null)
                const inadimplente = unidade?.inadimplente
                const initials = m.nome.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()
                const bgColors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-red-500']
                const color = bgColors[m.nome.charCodeAt(0) % bgColors.length]

                return (
                  <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`${color} flex h-9 w-9 items-center justify-center rounded-full text-white text-sm font-semibold flex-shrink-0`}>
                          {initials}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{m.nome}</p>
                          {m.email && <p className="text-xs text-muted-foreground">{m.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {unidade ? formatUnidade(unidade.bloco, unidade.numero) : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {m.telefone ? formatPhone(m.telefone) : '—'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${m.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {m.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {inadimplente ? (
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700">Inadimplente</span>
                      ) : (
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-green-100 text-green-700">Em dia</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-sm text-primary hover:underline">Detalhes</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
