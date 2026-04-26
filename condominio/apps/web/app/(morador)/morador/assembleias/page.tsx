import { createClient } from '@condoos/supabase/server'
import { AssembleiasMoradorClient } from '@/components/morador/assembleias-morador-client'

export const metadata = { title: 'Assembleias' }

export default async function MoradorAssembleiasPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: assembleias } = await supabase
    .from('assembleias')
    .select(
      'id, titulo, descricao, modalidade, status, data_inicio, data_fim, link_video, local, edital_url, ata_url, pautas_assembleia(id, ordem, titulo, descricao, permite_abstencao, encerrada, opcoes_pauta(id, ordem, texto))'
    )
    .order('data_inicio', { ascending: false })

  // Presença do usuário
  const { data: presencas } = await supabase
    .from('presencas_assembleia')
    .select('assembleia_id')
    .eq('perfil_id', user.id)

  // Votos do usuário
  const { data: meusVotos } = await supabase
    .from('votos_assembleia')
    .select('pauta_id, opcao_id, abstencao')
    .eq('perfil_id', user.id)

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Assembleias</h1>
        <p className="text-sm text-muted-foreground mt-1">Faça check-in e vote nas pautas</p>
      </div>
      <AssembleiasMoradorClient
        assembleias={(assembleias as any) ?? []}
        presencas={(presencas as Array<{ assembleia_id: string }>) ?? []}
        meusVotos={(meusVotos as any) ?? []}
      />
    </div>
  )
}
