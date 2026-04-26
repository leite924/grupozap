import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { ManutencoesClient } from '@/components/sindico/manutencoes-client'
import { getActiveCondominioId } from '@/lib/active-condominio'

export const metadata = { title: 'Manutenção Preventiva — Síndico' }

export default async function ManutencaoPage() {
  const supabase = await createClient()
  const condoId = await getActiveCondominioId()
  if (!condoId) return null

  const { data: manutencoes } = await supabase
    .from('manutencoes_preventivas')
    .select('*, registros_manutencao(id, executado_em, status, custo_real)')
    .eq('condominio_id', condoId)
    .eq('ativo', true)
    .order('proxima_em', { ascending: true })

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Manutenção Preventiva"
        description="Cronograma de manutenções obrigatórias — proteja-se de responsabilidade civil e criminal"
      />
      <ManutencoesClient manutencoes={(manutencoes as any) ?? []} />
    </div>
  )
}
