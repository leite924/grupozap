'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export interface VeiculoInput {
  tipo: 'carro' | 'moto' | 'bicicleta' | 'caminhao' | 'patinete' | 'outro'
  marca?: string
  modelo?: string
  cor?: string
  placa?: string
  ano?: number
  vaga?: string
  tag_acesso?: string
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

export async function criarVeiculo(input: VeiculoInput) {
  const { supabase, user, condoId, unidadeId } = await requireMorador()
  if (!unidadeId) throw new Error('Sem unidade vinculada ao seu perfil')

  const placa = input.placa?.toUpperCase().replace(/[^A-Z0-9]/g, '') ?? null

  const { data, error } = await supabase
    .from('veiculos')
    .insert({
      condominio_id: condoId,
      unidade_id: unidadeId,
      morador_id: user.id,
      ...input,
      placa,
    })
    .select('id')
    .single()
  if (error) throw error

  revalidatePath('/morador/veiculos')
  return data
}

export async function atualizarVeiculo(id: string, input: Partial<VeiculoInput>) {
  const { supabase } = await requireMorador()
  const placa = input.placa?.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const { error } = await supabase
    .from('veiculos')
    .update(placa !== undefined ? { ...input, placa } : input)
    .eq('id', id)
  if (error) throw error
  revalidatePath('/morador/veiculos')
}

export async function removerVeiculo(id: string) {
  const { supabase } = await requireMorador()
  const { error } = await supabase.from('veiculos').update({ ativo: false }).eq('id', id)
  if (error) throw error
  revalidatePath('/morador/veiculos')
}
