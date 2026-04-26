import { createClient } from '@condoos/supabase/server'
import { ClassificadosClient } from '@/components/morador/classificados-client'

export const metadata = { title: 'Classificados' }

export default async function MoradorClassificadosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: anuncios } = await supabase
    .from('classificados')
    .select(
      'id, tipo, titulo, descricao, preco, contato_whatsapp, fotos, status, criado_em, expira_em, morador_id, perfis:morador_id(nome)'
    )
    .or(`status.eq.ativo,morador_id.eq.${user.id}`)
    .order('criado_em', { ascending: false })

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Mural de Classificados</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Compre, venda, doe e troque com seus vizinhos.
        </p>
      </div>
      <ClassificadosClient anuncios={(anuncios as any) ?? []} userId={user.id} />
    </div>
  )
}
