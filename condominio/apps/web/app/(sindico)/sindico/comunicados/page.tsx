import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDateTime } from '@condoos/utils/dates'

export const metadata = { title: 'Comunicados — Síndico' }

export default async function ComunicadosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const { data: comunicados } = await supabase
    .from('comunicados')
    .select('*, perfis(nome)')
    .eq('condominio_id', perfil.condominio_id)
    .order('criado_em', { ascending: false })

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Comunicados"
        description="Avisos e informações para os moradores"
        action={
          <a
            href="/sindico/comunicados/novo"
            className="inline-flex h-10 px-4 items-center rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition"
          >
            + Novo Comunicado
          </a>
        }
      />

      <div className="space-y-4">
        {comunicados?.length === 0 && (
          <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground text-sm">
            Nenhum comunicado publicado ainda
          </div>
        )}
        {comunicados?.map((c) => (
          <div key={c.id} className={`bg-card rounded-xl border shadow-sm overflow-hidden ${c.urgente ? 'border-red-300' : 'border-border'}`}>
            {c.urgente && (
              <div className="bg-red-500 text-white text-xs font-semibold px-4 py-1.5 flex items-center gap-2">
                🚨 COMUNICADO URGENTE
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-foreground text-lg">{c.titulo}</h3>
                <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0 ml-4">
                  <span>Por {(c.perfis as { nome: string } | null)?.nome ?? 'Síndico'}</span>
                  <span>•</span>
                  <span>{formatDateTime(c.criado_em)}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{c.conteudo}</p>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  📢 Destinatários: {
                    typeof c.destinatarios === 'string' ? c.destinatarios :
                    (c.destinatarios as { tipo: string } | null)?.tipo === 'todos' ? 'Todos os moradores' : 'Selecionados'
                  }
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
