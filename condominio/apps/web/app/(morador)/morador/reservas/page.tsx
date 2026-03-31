import { createClient } from '@condoos/supabase/server'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Reservas — Morador' }

const statusColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-700',
  confirmada: 'bg-green-100 text-green-700',
  cancelada: 'bg-red-100 text-red-700',
}

export default async function MoradorReservasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const [{ data: reservas }, { data: areas }] = await Promise.all([
    supabase.from('reservas').select('*, areas_comuns(nome)').eq('morador_id', user.id).order('data_inicio', { ascending: false }),
    supabase.from('areas_comuns').select('*').eq('condominio_id', perfil.condominio_id).eq('ativo', true),
  ])

  return (
    <div className="animate-fadeIn space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Reservas</h1>
        <a href="/morador/reservas/nova" className="h-10 px-4 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition flex items-center">
          + Nova Reserva
        </a>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground mb-3">Áreas Disponíveis</p>
        <div className="space-y-2">
          {areas?.map(area => (
            <div key={area.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">{area.nome}</p>
                <p className="text-xs text-muted-foreground">{area.horario_inicio} – {area.horario_fim}</p>
              </div>
              <a href={`/morador/reservas/nova?area=${area.id}`} className="text-xs text-purple-600 font-medium hover:underline">
                Reservar →
              </a>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground mb-3">Minhas Reservas</p>
        <div className="space-y-3">
          {reservas?.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📅</div>
              <p className="text-sm">Nenhuma reserva realizada</p>
            </div>
          )}
          {reservas?.map(r => (
            <div key={r.id} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-start justify-between">
                <p className="text-sm font-semibold text-foreground">{(r.areas_comuns as { nome: string } | null)?.nome ?? '—'}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[r.status] ?? ''}`}>
                  {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDateTime(r.data_inicio)} → {formatDateTime(r.data_fim)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
