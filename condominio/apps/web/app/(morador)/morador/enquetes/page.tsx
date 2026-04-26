import { createClient } from '@condoos/supabase/server'
import { EnquetesMoradorClient } from '@/components/morador/enquetes-morador-client'

export const metadata = { title: 'Enquetes' }

export default async function MoradorEnquetesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: enquetes } = await supabase
    .from('enquetes')
    .select(
      'id, titulo, pergunta, descricao, status, multipla_escolha, anonima, publica_resultado, encerra_em, opcoes_enquete(id, ordem, texto)'
    )
    .in('status', ['aberta', 'encerrada'])
    .order('inicia_em', { ascending: false })

  // Quais o usuário já votou?
  const { data: meusVotos } = await supabase
    .from('votos_enquete')
    .select('enquete_id, opcao_id')
    .eq('perfil_id', user.id)

  // Resultados das enquetes públicas
  const enqIds = (enquetes as Array<{ id: string }> | null)?.map((e) => e.id) ?? []
  const { data: votosTodos } = await supabase
    .from('votos_enquete')
    .select('enquete_id, opcao_id')
    .in('enquete_id', enqIds)

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Enquetes</h1>
        <p className="text-sm text-muted-foreground mt-1">Vote nas decisões do seu condomínio</p>
      </div>
      <EnquetesMoradorClient
        enquetes={(enquetes as any) ?? []}
        meusVotos={(meusVotos as any) ?? []}
        votosTodos={(votosTodos as any) ?? []}
      />
    </div>
  )
}
