'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export async function gerarCobrancas(condominioId: string, competencia: string, valor: number, vencimento: string, descricao: string) {
  const supabase = await createClient()

  const { data: unidades, error: unidadesError } = await supabase
    .from('unidades')
    .select('id')
    .eq('condominio_id', condominioId)

  if (unidadesError) throw unidadesError

  const cobrancas = (unidades ?? []).map(u => ({
    condominio_id: condominioId,
    unidade_id: u.id,
    descricao,
    valor,
    vencimento,
    status: 'pendente' as const,
    competencia,
  }))

  const { error } = await supabase.from('cobrancas').insert(cobrancas)
  if (error) throw error

  // Optionally: create charges in Asaas here via fetch()
  revalidatePath('/sindico/financeiro')
  return { count: cobrancas.length }
}

export async function marcarComoPago(cobrancaId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('cobrancas')
    .update({ status: 'pago', pago_em: new Date().toISOString() })
    .eq('id', cobrancaId)

  if (error) throw error
  revalidatePath('/sindico/financeiro')
}
