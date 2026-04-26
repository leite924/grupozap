import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { EnquetesClient } from '@/components/sindico/enquetes-client'
import { getActiveCondominioId } from '@/lib/active-condominio'

export const metadata = { title: 'Enquetes — Síndico' }

export default async function EnquetesPage() {
  const supabase = await createClient()
  const condoId = await getActiveCondominioId()
  if (!condoId) return null

  const { data: enquetes } = await supabase
    .from('enquetes')
    .select(
      'id, titulo, pergunta, status, multipla_escolha, anonima, publica_resultado, inicia_em, encerra_em, criado_em, opcoes_enquete(id, ordem, texto)'
    )
    .eq('condominio_id', condoId)
    .order('criado_em', { ascending: false })

  // Conta votos por enquete
  const enqIds = (enquetes as Array<{ id: string }> | null)?.map((e) => e.id) ?? []
  const { data: votos } = await supabase
    .from('votos_enquete')
    .select('enquete_id, opcao_id')
    .in('enquete_id', enqIds)

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Enquetes"
        description="Pesquisas rápidas com moradores — coletar opiniões, prioridades e feedback"
      />
      <EnquetesClient enquetes={(enquetes as any) ?? []} votos={(votos as any) ?? []} />
    </div>
  )
}
