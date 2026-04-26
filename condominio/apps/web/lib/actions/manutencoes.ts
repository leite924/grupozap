'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'
import { getActiveCondominioId } from '@/lib/active-condominio'

export interface ManutencaoInput {
  titulo: string
  descricao?: string
  area?: string
  responsavel_id?: string
  prestador_id?: string
  frequencia: 'diaria' | 'semanal' | 'quinzenal' | 'mensal' | 'bimestral' | 'trimestral' | 'semestral' | 'anual'
  proxima_em: string
  custo_estimado?: number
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

export async function criarManutencao(input: ManutencaoInput) {
  const { supabase, user, condoId } = await requireGestor()

  const { error } = await supabase.from('manutencoes_preventivas').insert({
    condominio_id: condoId,
    titulo: input.titulo,
    descricao: input.descricao,
    area: input.area,
    responsavel_id: input.responsavel_id,
    prestador_id: input.prestador_id,
    frequencia: input.frequencia,
    proxima_em: input.proxima_em,
    custo_estimado: input.custo_estimado,
    criado_por: user.id,
  })
  if (error) throw error
  revalidatePath('/sindico/manutencao')
}

export async function registrarExecucao(input: {
  manutencao_id: string
  status?: 'concluida' | 'agendada' | 'em_andamento' | 'atrasada' | 'cancelada'
  custo_real?: number
  observacoes?: string
  laudo_url?: string
  fotos?: string[]
}) {
  const { supabase, user } = await requireGestor()

  const { error } = await supabase.from('registros_manutencao').insert({
    manutencao_id: input.manutencao_id,
    executado_por: user.id,
    status: input.status ?? 'concluida',
    custo_real: input.custo_real,
    observacoes: input.observacoes,
    laudo_url: input.laudo_url,
    fotos: input.fotos ?? [],
  })
  if (error) throw error

  // Avança a próxima data baseado na frequência
  const { data: manut } = await supabase
    .from('manutencoes_preventivas')
    .select('frequencia, proxima_em')
    .eq('id', input.manutencao_id)
    .single()

  const m = manut as { frequencia: string; proxima_em: string } | null
  if (m && (input.status ?? 'concluida') === 'concluida') {
    const dias: Record<string, number> = {
      diaria: 1,
      semanal: 7,
      quinzenal: 15,
      mensal: 30,
      bimestral: 60,
      trimestral: 90,
      semestral: 180,
      anual: 365,
    }
    const passo = dias[m.frequencia] ?? 30
    const proxima = new Date()
    proxima.setDate(proxima.getDate() + passo)
    await supabase
      .from('manutencoes_preventivas')
      .update({ proxima_em: proxima.toISOString().slice(0, 10), ultima_em: new Date().toISOString().slice(0, 10) })
      .eq('id', input.manutencao_id)
  }

  revalidatePath('/sindico/manutencao')
}

export async function arquivarManutencao(id: string) {
  const { supabase } = await requireGestor()
  const { error } = await supabase
    .from('manutencoes_preventivas')
    .update({ ativo: false })
    .eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/manutencao')
}
