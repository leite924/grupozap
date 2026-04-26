'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'
import { getActiveCondominioId } from '@/lib/active-condominio'

export interface AssembleiaInput {
  titulo: string
  descricao?: string
  pauta?: string
  modalidade: 'presencial' | 'virtual' | 'hibrida'
  link_video?: string
  local?: string
  data_inicio: string
  data_fim?: string
  quorum_minimo?: number
  edital_url?: string
}

async function requireGestor() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  const role = user.user_metadata?.role
  if (!['sindico', 'admin', 'superadmin'].includes(role)) {
    throw new Error('Acesso negado')
  }
  const condoId = await getActiveCondominioId()
  if (!condoId) throw new Error('Condomínio ativo não definido')
  return { supabase, user, condoId }
}

export async function criarAssembleia(input: AssembleiaInput) {
  const { supabase, user, condoId } = await requireGestor()

  const { data, error } = await supabase
    .from('assembleias')
    .insert({
      condominio_id: condoId,
      titulo: input.titulo,
      descricao: input.descricao,
      pauta: input.pauta,
      modalidade: input.modalidade,
      link_video: input.link_video,
      local: input.local,
      data_inicio: input.data_inicio,
      data_fim: input.data_fim,
      quorum_minimo: input.quorum_minimo ?? 1,
      edital_url: input.edital_url,
      criado_por: user.id,
    })
    .select('id')
    .single()

  if (error) throw error
  revalidatePath('/sindico/assembleias')
  return data
}

export async function adicionarPauta(input: {
  assembleia_id: string
  titulo: string
  descricao?: string
  permite_abstencao?: boolean
  exige_maioria?: 'simples' | 'absoluta' | '2_3' | '3_4'
  opcoes: string[]
}) {
  const { supabase } = await requireGestor()

  // Pega próxima ordem
  const { count } = await supabase
    .from('pautas_assembleia')
    .select('*', { count: 'exact', head: true })
    .eq('assembleia_id', input.assembleia_id)

  const { data: pauta, error } = await supabase
    .from('pautas_assembleia')
    .insert({
      assembleia_id: input.assembleia_id,
      ordem: count ?? 0,
      titulo: input.titulo,
      descricao: input.descricao,
      permite_abstencao: input.permite_abstencao ?? true,
      exige_maioria: input.exige_maioria ?? 'simples',
    })
    .select('id')
    .single()
  if (error) throw error

  const opcoesData = input.opcoes.map((texto, ordem) => ({
    pauta_id: (pauta as { id: string }).id,
    ordem,
    texto,
  }))
  const { error: opErr } = await supabase.from('opcoes_pauta').insert(opcoesData)
  if (opErr) throw opErr

  revalidatePath('/sindico/assembleias')
  return pauta
}

export async function abrirAssembleia(assembleiaId: string) {
  const { supabase } = await requireGestor()
  const { error } = await supabase
    .from('assembleias')
    .update({ status: 'em_andamento' })
    .eq('id', assembleiaId)
  if (error) throw error
  revalidatePath('/sindico/assembleias')
  revalidatePath('/morador/assembleias')
}

export async function encerrarAssembleia(assembleiaId: string) {
  const { supabase } = await requireGestor()
  const { error } = await supabase
    .from('assembleias')
    .update({ status: 'encerrada', data_fim: new Date().toISOString() })
    .eq('id', assembleiaId)
  if (error) throw error

  await supabase
    .from('pautas_assembleia')
    .update({ encerrada: true, encerrada_em: new Date().toISOString() })
    .eq('assembleia_id', assembleiaId)

  revalidatePath('/sindico/assembleias')
  revalidatePath('/morador/assembleias')
}

// Morador
export async function fazerCheckIn(assembleiaId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: unidade } = await supabase
    .from('unidades')
    .select('id')
    .eq('morador_id', user.id)
    .maybeSingle()

  const { error } = await supabase.from('presencas_assembleia').upsert(
    {
      assembleia_id: assembleiaId,
      perfil_id: user.id,
      unidade_id: (unidade as { id: string } | null)?.id,
    },
    { onConflict: 'assembleia_id,perfil_id' }
  )
  if (error) throw error
  revalidatePath('/morador/assembleias')
}

export async function votar(input: {
  pauta_id: string
  opcao_id?: string
  abstencao?: boolean
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: unidade } = await supabase
    .from('unidades')
    .select('id')
    .eq('morador_id', user.id)
    .maybeSingle()

  const { error } = await supabase.from('votos_assembleia').insert({
    pauta_id: input.pauta_id,
    perfil_id: user.id,
    unidade_id: (unidade as { id: string } | null)?.id,
    opcao_id: input.abstencao ? null : input.opcao_id,
    abstencao: input.abstencao ?? false,
  })
  if (error) throw error
  revalidatePath('/morador/assembleias')
}
