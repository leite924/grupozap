import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'

export const metadata = { title: 'Prestadores — Síndico' }

export default async function PrestadoresPage() {
  const supabase = await createClient()

  const { data: prestadores } = await supabase
    .from('prestadores')
    .select('*, perfis(nome, email, telefone)')
    .eq('ativo', true)
    .order('razao_social')

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Prestadores de Serviço"
        description="Empresas e profissionais credenciados"
        action={
          <button className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
            + Convidar Prestador
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {prestadores?.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground text-sm">
            <div className="text-4xl mb-3">🏗️</div>
            Nenhum prestador cadastrado
          </div>
        )}
        {prestadores?.map(p => (
          <div key={p.id} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-start gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm flex-shrink-0">
                {p.razao_social.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">{p.razao_social}</p>
                {p.cnpj && <p className="text-xs text-muted-foreground font-mono">{p.cnpj}</p>}
              </div>
            </div>
            {p.avaliacao_media && (
              <p className="text-sm mb-2">
                {'⭐'.repeat(Math.round(p.avaliacao_media))} <span className="text-muted-foreground text-xs">{p.avaliacao_media.toFixed(1)}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {p.especialidades.map((e: string) => (
                <span key={e} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full capitalize">{e}</span>
              ))}
            </div>
            <div className="flex gap-2 text-xs text-muted-foreground">
              {(p.perfis as { telefone: string | null } | null)?.telefone && <span>📱 {(p.perfis as { telefone: string | null } | null)!.telefone}</span>}
            </div>
            <button className="mt-3 w-full h-9 rounded-lg border border-border text-sm font-medium hover:bg-muted transition">
              Ver Chamados →
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
