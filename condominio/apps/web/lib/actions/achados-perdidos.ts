'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'
import { getActiveCondominioId } from '@/lib/active-condominio'

export interface AchadoInput {
  titulo: string
  descricao?: string
  local_encontro?: string
  encontrado_em?: string
  foto_url?: string
}

export async function registrarAchado(input: AchadoInput) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const role = user.user_metadata?.role
  if (!['porteiro', 'sindico', 'admin', 'superadmin'].includes(role)) {
    throw new Error('Apenas funcionários podem registrar achados')
  }

  const condoId = await getActiveCondominioId()
  if (!condoId) throw new Error('Condomínio ativo não definido')

  const { data, error } = await supabase
    .from('achados_perdidos')
    .insert({
      condominio_id: condoId,
      titulo: input.titulo,
      descricao: input.descricao,
      local_encontro: input.local_encontro,
      encontrado_em: input.encontrado_em ?? new Date().toISOString(),
      foto_url: input.foto_url,
      registrado_por: user.id,
    })
    .select('id')
    .single()
  if (error) throw error

  revalidatePath('/portaria/ocorrencias')
  revalidatePath('/morador/achados-perdidos')
  return data
}

export async function marcarComoDevolvido(input: {
  id: string
  devolvido_para?: string
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { error } = await supabase
    .from('achados_perdidos')
    .update({
      status: 'devolvido',
      devolvido_em: new Date().toISOString(),
      devolvido_para: input.devolvido_para,
    })
    .eq('id', input.id)
  if (error) throw error

  revalidatePath('/portaria/ocorrencias')
  revalidatePath('/morador/achados-perdidos')
}
