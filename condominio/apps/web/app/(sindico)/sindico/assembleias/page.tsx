import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { AssembleiasClient } from '@/components/sindico/assembleias-client'
import { getActiveCondominioId } from '@/lib/active-condominio'

export const metadata = { title: 'Assembleias — Síndico' }

export default async function AssembleiasPage() {
  const supabase = await createClient()
  const condoId = await getActiveCondominioId()
  if (!condoId) return null

  const { data: assembleias } = await supabase
    .from('assembleias')
    .select(
      'id, titulo, descricao, modalidade, status, data_inicio, data_fim, link_video, local, quorum_minimo, ata_url, edital_url, criado_em'
    )
    .eq('condominio_id', condoId)
    .order('data_inicio', { ascending: false })

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Assembleias"
        description="Convocações, votações eletrônicas e atas digitais"
      />
      <AssembleiasClient assembleias={(assembleias as any) ?? []} />
    </div>
  )
}
