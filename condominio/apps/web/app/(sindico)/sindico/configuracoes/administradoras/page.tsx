import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { AdministradorasClient } from '@/components/sindico/administradoras-client'

export const metadata = { title: 'Administradoras — Síndico' }

export default async function AdministradorasPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null
  const condoId = (perfil as { condominio_id: string }).condominio_id

  // Vínculos ativos (admins já aceitos)
  const { data: vinculos } = await supabase
    .from('admin_condominios')
    .select('admin_id, ativo, criado_em, convite_aceito_em, perfis:admin_id(id, nome, email, telefone)')
    .eq('condominio_id', condoId)
    .order('criado_em', { ascending: false })

  // Convites pendentes
  const { data: convites } = await supabase
    .from('convites_admin')
    .select('id, email, criado_em, expira_em, aceito_em, cancelado_em, mensagem')
    .eq('condominio_id', condoId)
    .order('criado_em', { ascending: false })

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Administradoras"
        description="Convide profissionais ou empresas para administrar este condomínio"
      />

      <AdministradorasClient
        vinculos={(vinculos as unknown as Array<{
          admin_id: string
          ativo: boolean
          criado_em: string
          convite_aceito_em: string | null
          perfis: { id: string; nome: string; email: string | null; telefone: string | null }
        }>) ?? []}
        convites={(convites as unknown as Array<{
          id: string
          email: string
          criado_em: string
          expira_em: string
          aceito_em: string | null
          cancelado_em: string | null
          mensagem: string | null
        }>) ?? []}
      />
    </div>
  )
}
