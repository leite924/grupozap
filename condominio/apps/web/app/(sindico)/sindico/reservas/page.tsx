import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Reservas — Síndico' }

const statusColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-700',
  confirmada: 'bg-green-100 text-green-700',
  cancelada: 'bg-red-100 text-red-700',
}

export default async function ReservasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const { data: reservas } = await supabase
    .from('reservas')
    .select('*, areas_comuns(nome), perfis(nome)')
    .eq('condominio_id', perfil.condominio_id)
    .order('data_inicio', { ascending: false })

  const { data: areas } = await supabase
    .from('areas_comuns')
    .select('*')
    .eq('condominio_id', perfil.condominio_id)
    .eq('ativo', true)

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Reservas de Áreas Comuns"
        description="Gerencie as reservas do condomínio"
        action={
          <button className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
            + Nova Área
          </button>
        }
      />

      {/* Areas Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {areas?.map((area) => (
          <div key={area.id} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-foreground">{area.nome}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${area.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                {area.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            {area.descricao && <p className="text-xs text-muted-foreground mb-3">{area.descricao}</p>}
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              {area.capacidade && <span>👥 Até {area.capacidade} pessoas</span>}
              <span>🕒 {area.horario_inicio} – {area.horario_fim}</span>
              {area.valor_taxa > 0 && <span>💰 {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(area.valor_taxa)}</span>}
            </div>
          </div>
        ))}
        {areas?.length === 0 && (
          <div className="col-span-3 text-center py-8 text-muted-foreground text-sm">
            Nenhuma área comum cadastrada
          </div>
        )}
      </div>

      {/* Reservas Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Solicitações de Reserva</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Área</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Morador</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data/Hora</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reservas?.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-sm text-muted-foreground">
                    Nenhuma reserva encontrada
                  </td>
                </tr>
              )}
              {reservas?.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">
                    {(r.areas_comuns as { nome: string } | null)?.nome ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {(r.perfis as { nome: string } | null)?.nome ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {formatDateTime(r.data_inicio)} → {formatDateTime(r.data_fim)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[r.status] ?? ''}`}>
                      {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {r.status === 'pendente' && (
                      <div className="flex gap-2 justify-end">
                        <button className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 transition">Aprovar</button>
                        <button className="text-xs px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600 transition">Recusar</button>
                      </div>
                    )}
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
