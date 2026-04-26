'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export interface ClassificadoInput {
  tipo: 'venda' | 'aluguel' | 'doacao' | 'troca' | 'servico' | 'achados'
  titulo: string
  descricao: string
  preco?: number
  contato_whatsapp?: string
  fotos?: string[]
}

async function requireMorador() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id, role')
    .eq('id', user.id)
    .single()
  if (!perfil) throw new Error('Perfil não encontrado')

  return { supabase, user, condoId: (perfil as { condominio_id: string }).condominio_id }
}

export async function publicarClassificado(input: ClassificadoInput) {
  const { supabase, user, condoId } = await requireMorador()

  const { data, error } = await supabase
    .from('classificados')
    .insert({
      condominio_id: condoId,
      morador_id: user.id,
      tipo: input.tipo,
      titulo: input.titulo,
      descricao: input.descricao,
      preco: input.preco,
      contato_whatsapp: input.contato_whatsapp,
      fotos: input.fotos ?? [],
    })
    .select('id')
    .single()
  if (error) throw error

  revalidatePath('/morador/classificados')
  return data
}

export async function pausarClassificado(id: string) {
  const { supabase } = await requireMorador()
  const { error } = await supabase.from('classificados').update({ status: 'pausado' }).eq('id', id)
  if (error) throw error
  revalidatePath('/morador/classificados')
}

export async function reativarClassificado(id: string) {
  const { supabase } = await requireMorador()
  const { error } = await supabase.from('classificados').update({ status: 'ativo' }).eq('id', id)
  if (error) throw error
  revalidatePath('/morador/classificados')
}

export async function finalizarClassificado(id: string) {
  const { supabase } = await requireMorador()
  const { error } = await supabase
    .from('classificados')
    .update({ status: 'finalizado' })
    .eq('id', id)
  if (error) throw error
  revalidatePath('/morador/classificados')
}
