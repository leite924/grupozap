import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { AssembleiaDetalheClient } from '@/components/sindico/assembleia-detalhe-client'
import { notFound } from 'next/navigation'

export const metadata = { title: 'Detalhes da Assembleia — Síndico' }

export default async function AssembleiaDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: assembleia } = await supabase
    .from('assembleias')
    .select('*')
    .eq('id', id)
    .single()

  if (!assembleia) notFound()

  const { data: pautas } = await supabase
    .from('pautas_assembleia')
    .select('id, ordem, titulo, descricao, permite_abstencao, exige_maioria, encerrada, opcoes_pauta(id, ordem, texto)')
    .eq('assembleia_id', id)
    .order('ordem')

  const { data: votos } = await supabase
    .from('votos_assembleia')
    .select('pauta_id, opcao_id, abstencao')
    .in('pauta_id', (pautas as Array<{ id: string }> | null)?.map((p) => p.id) ?? [])

  const { data: presencas } = await supabase
    .from('presencas_assembleia')
    .select('perfil_id, presenca_em, perfis:perfil_id(nome)')
    .eq('assembleia_id', id)

  return (
    <div className="animate-fadeIn">
      <PageHeader title={(assembleia as { titulo: string }).titulo} description="Pautas e votação" />
      <AssembleiaDetalheClient
        assembleia={assembleia as any}
        pautas={(pautas as any) ?? []}
        votos={(votos as any) ?? []}
        presencas={(presencas as any) ?? []}
      />
    </div>
  )
}
