import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatCNPJ, formatPhone } from '@condoos/utils/formatters'

export const metadata = { title: 'Perfil — Prestador' }

export default async function PrestadorPerfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('*').eq('id', user.id).single()
  const { data: prestador } = await supabase.from('prestadores').select('*').eq('user_id', user.id).single()

  return (
    <div className="animate-fadeIn">
      <PageHeader title="Meu Perfil" description="Informações da sua empresa" />

      <div className="space-y-4">
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-4">Dados Pessoais</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Nome</label>
              <p className="text-sm text-foreground">{perfil?.nome ?? '—'}</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">E-mail</label>
              <p className="text-sm text-foreground">{perfil?.email ?? user?.email ?? '—'}</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Telefone</label>
              <p className="text-sm text-foreground">{perfil?.telefone ? formatPhone(perfil.telefone) : '—'}</p>
            </div>
          </div>
        </div>

        {prestador && (
          <div className="bg-card rounded-xl border border-border p-6">
            <h2 className="font-semibold text-foreground mb-4">Dados da Empresa</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Razão Social</label>
                <p className="text-sm text-foreground">{prestador.razao_social}</p>
              </div>
              {prestador.cnpj && (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">CNPJ</label>
                  <p className="text-sm text-foreground">{formatCNPJ(prestador.cnpj)}</p>
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Especialidades</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {prestador.especialidades.map((e: string) => (
                    <span key={e} className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full capitalize">{e}</span>
                  ))}
                </div>
              </div>
              {prestador.avaliacao_media && (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Avaliação Média</label>
                  <p className="text-sm text-foreground">{'⭐'.repeat(Math.round(prestador.avaliacao_media))} {prestador.avaliacao_media.toFixed(1)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-card rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground">Para atualizar seus dados, entre em contato com o suporte.</p>
        </div>
      </div>
    </div>
  )
}
