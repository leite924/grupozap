import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { listarCondominiosDoAdmin, getActiveCondominioId } from '@/lib/active-condominio'
import { CondominioCard } from '@/components/admin/condominio-card'

export const metadata = { title: 'Meus Condomínios — Administradora' }

export default async function AdminCondominiosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const condominios = await listarCondominiosDoAdmin()
  const activeId = await getActiveCondominioId()
  const isSuperadmin = user.user_metadata?.role === 'superadmin'

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title={isSuperadmin ? 'Todos os Condomínios' : 'Meus Condomínios'}
        description={
          isSuperadmin
            ? `${condominios.length} condomínios na plataforma`
            : `${condominios.length} ${condominios.length === 1 ? 'condomínio vinculado' : 'condomínios vinculados'}`
        }
      />

      {condominios.length === 0 ? (
        <div className="bg-card rounded-xl border border-border shadow-sm p-12 text-center">
          <p className="text-base font-medium text-foreground mb-2">
            Você ainda não tem nenhum condomínio vinculado
          </p>
          <p className="text-sm text-muted-foreground">
            Aguarde o convite de um síndico ou peça que ele adicione você no painel
            <br />
            <span className="font-mono text-xs">/sindico/configuracoes/administradoras</span>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {condominios.map((c) => (
            <CondominioCard
              key={c.id}
              condominio={c}
              ativo={c.id === activeId}
              isSuperadmin={isSuperadmin}
            />
          ))}
        </div>
      )}
    </div>
  )
}
