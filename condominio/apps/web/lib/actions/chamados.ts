'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateChamadoStatus(chamadoId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const updateData: Record<string, any> = { status }
  if (status === 'resolvido') {
    updateData.resolvido_em = new Date().toISOString()
  }

  const { error } = await supabase
    .from('chamados')
    .update(updateData)
    .eq('id', chamadoId)

  if (error) throw error

  revalidatePath('/sindico/chamados')
  revalidatePath('/prestador/chamados')
}

export async function assignPrestador(chamadoId: string, prestadorId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('chamados')
    .update({
      prestador_id: prestadorId,
      status: 'em_andamento',
    })
    .eq('id', chamadoId)

  if (error) throw error
  revalidatePath('/sindico/chamados')
}

export async function createChamado(data: {
  titulo: string
  descricao: string
  categoria: string
  prioridade: string
  condominio_id: string
  solicitante_id: string
}) {
  const supabase = await createClient()

  const { error, data: chamado } = await supabase
    .from('chamados')
    .insert({
      ...data,
      status: 'aberto',
      fotos: [],
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath('/sindico/chamados')
  revalidatePath('/morador/chamados')
  return chamado
}
