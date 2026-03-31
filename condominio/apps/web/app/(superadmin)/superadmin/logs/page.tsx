import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Logs — Super Admin' }

export default async function LogsPage() {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('logs_auditoria')
    .select('*')
    .order('criado_em', { ascending: false })
    .limit(100)

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Logs de Auditoria" description="Rastreamento de todas as ações na plataforma" />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex gap-2">
          <select className="h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none">
            <option>Todas as ações</option>
            <option>INSERT</option>
            <option>UPDATE</option>
            <option>DELETE</option>
          </select>
          <select className="h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none">
            <option>Todas as tabelas</option>
            <option>condominios</option>
            <option>perfis</option>
            <option>cobrancas</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Data/Hora</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Ação</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Tabela</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Usuário</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs?.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-sm text-muted-foreground">
                    Nenhum log registrado
                  </td>
                </tr>
              )}
              {logs?.map(log => (
                <tr key={log.id} className="hover:bg-muted/30 transition-colors font-mono">
                  <td className="px-6 py-3 text-xs text-muted-foreground">{formatDateTime(log.criado_em)}</td>
                  <td className="px-6 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                      log.acao === 'INSERT' ? 'bg-green-100 text-green-700' :
                      log.acao === 'UPDATE' ? 'bg-yellow-100 text-yellow-700' :
                      log.acao === 'DELETE' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{log.acao}</span>
                  </td>
                  <td className="px-6 py-3 text-xs text-foreground">{log.tabela ?? '—'}</td>
                  <td className="px-6 py-3 text-xs text-muted-foreground">{log.user_id?.slice(0, 8) ?? 'sistema'}...</td>
                  <td className="px-6 py-3 text-xs text-muted-foreground">{log.ip ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
