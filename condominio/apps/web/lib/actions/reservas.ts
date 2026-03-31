'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateReservaStatus(reservaId: string, status: 'confirmada' | 'cancelada', aprovadorId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('reservas')
    .update({ status, aprovado_por: aprovadorId })
    .eq('id', reservaId)

  if (error) throw error
  revalidatePath('/sindico/reservas')
  revalidatePath('/morador/reservas')
}

export async function createReserva(data: {
  area_id: string
  morador_id: string
  unidade_id: string
  condominio_id: string
  data_inicio: string
  data_fim: string
  observacoes?: string
}) {
  const supabase = await createClient()

  // Check for conflicts
  const { data: conflicts } = await supabase
    .from('reservas')
    .select('id')
    .eq('area_id', data.area_id)
    .eq('status', 'confirmada')
    .or(`and(data_inicio.lte.${data.data_fim},data_fim.gte.${data.data_inicio})`)

  if ((conflicts?.length ?? 0) > 0) {
    throw new Error('Horário já reservado para esta área')
  }

  const { error, data: reserva } = await supabase
    .from('reservas')
    .insert({ ...data, status: 'pendente' })
    .select()
    .single()

  if (error) throw error
  revalidatePath('/morador/reservas')
  return reserva
}
