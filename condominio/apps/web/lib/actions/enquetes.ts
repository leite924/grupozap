'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'
import { getActiveCondominioId } from '@/lib/active-condominio'

export interface EnqueteInput {
  titulo: string
  pergunta: string
  descricao?: string
  multipla_escolha?: boolean
  anonima?: boolean
  publica_resultado?: boolean
  encerra_em?: string
  opcoes: string[]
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

export async function criarEnquete(input: EnqueteInput) {
  const { supabase, user, condoId } = await requireGestor()

  const { data: enquete, error } = await supabase
    .from('enquetes')
    .insert({
      condominio_id: condoId,
      titulo: input.titulo,
      pergunta: input.pergunta,
      descricao: input.descricao,
      multipla_escolha: input.multipla_escolha ?? false,
      anonima: input.anonima ?? false,
      publica_resultado: input.publica_resultado ?? true,
      encerra_em: input.encerra_em,
      criada_por: user.id,
    })
    .select('id')
    .single()
  if (error) throw error

  const opcoesData = input.opcoes
    .filter((t) => t.trim())
    .map((texto, ordem) => ({
      enquete_id: (enquete as { id: string }).id,
      ordem,
      texto: texto.trim(),
    }))
  if (opcoesData.length > 0) {
    const { error: opErr } = await supabase.from('opcoes_enquete').insert(opcoesData)
    if (opErr) throw opErr
  }

  revalidatePath('/sindico/enquetes')
  return enquete
}

export async function publicarEnquete(id: string) {
  const { supabase } = await requireGestor()
  const { error } = await supabase.from('enquetes').update({ status: 'aberta' }).eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/enquetes')
  revalidatePath('/morador/enquetes')
}

export async function encerrarEnquete(id: string) {
  const { supabase } = await requireGestor()
  const { error } = await supabase
    .from('enquetes')
    .update({ status: 'encerrada', encerra_em: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/enquetes')
  revalidatePath('/morador/enquetes')
}

export async function votarEnquete(input: { enquete_id: string; opcao_ids: string[] }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const rows = input.opcao_ids.map((opcao_id) => ({
    enquete_id: input.enquete_id,
    opcao_id,
    perfil_id: user.id,
  }))
  const { error } = await supabase.from('votos_enquete').insert(rows)
  if (error) throw error
  revalidatePath('/morador/enquetes')
}
