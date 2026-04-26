'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export interface PetInput {
  nome: string
  especie: 'cao' | 'gato' | 'ave' | 'roedor' | 'reptil' | 'peixe' | 'outro'
  raca?: string
  porte?: 'mini' | 'pequeno' | 'medio' | 'grande' | 'gigante'
  cor?: string
  data_nascimento?: string
  peso_kg?: number
  vacina_antirrabica_em?: string
  vacina_v8_v10_em?: string
  vermifugacao_em?: string
  microchip?: string
  observacoes?: string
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

  const { data: unidade } = await supabase
    .from('unidades')
    .select('id')
    .eq('morador_id', user.id)
    .maybeSingle()

  return {
    supabase,
    user,
    condoId: (perfil as { condominio_id: string }).condominio_id,
    unidadeId: (unidade as { id: string } | null)?.id,
  }
}

export async function criarPet(input: PetInput) {
  const { supabase, user, condoId, unidadeId } = await requireMorador()
  if (!unidadeId) throw new Error('Sem unidade vinculada ao seu perfil')

  const { data, error } = await supabase
    .from('pets')
    .insert({
      condominio_id: condoId,
      unidade_id: unidadeId,
      morador_id: user.id,
      ...input,
    })
    .select('id')
    .single()
  if (error) throw error

  revalidatePath('/morador/pets')
  return data
}

export async function atualizarPet(id: string, input: Partial<PetInput>) {
  const { supabase } = await requireMorador()
  const { error } = await supabase.from('pets').update(input).eq('id', id)
  if (error) throw error
  revalidatePath('/morador/pets')
}

export async function removerPet(id: string) {
  const { supabase } = await requireMorador()
  const { error } = await supabase.from('pets').update({ ativo: false }).eq('id', id)
  if (error) throw error
  revalidatePath('/morador/pets')
}
