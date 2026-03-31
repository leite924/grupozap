import { createClient } from '@condoos/supabase/server'
import { formatDate } from '@condoos/utils/dates'
import { formatFileSize } from '@condoos/utils/formatters'

export const metadata = { title: 'Documentos — Morador' }

export default async function DocumentosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const { data: documentos } = await supabase
    .from('documentos')
    .select('*')
    .eq('condominio_id', perfil.condominio_id)
    .eq('publico', true)
    .order('criado_em', { ascending: false })

  const categorias = [...new Set(documentos?.map(d => d.categoria) ?? [])]

  return (
    <div className="animate-fadeIn space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Documentos</h1>
        <p className="text-sm text-muted-foreground">Convenção, regulamento e atas do condomínio</p>
      </div>

      {documentos?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <div className="text-4xl mb-3">📁</div>
          <p className="text-sm">Nenhum documento disponível</p>
        </div>
      )}

      {categorias.map(cat => (
        <div key={cat}>
          <p className="text-sm font-semibold text-foreground mb-3 capitalize">{cat}</p>
          <div className="space-y-2">
            {documentos?.filter(d => d.categoria === cat).map(doc => (
              <a
                key={doc.id}
                href={doc.arquivo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:bg-muted/50 transition"
              >
                <div className="text-2xl flex-shrink-0">📄</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{doc.titulo}</p>
                  {doc.descricao && <p className="text-xs text-muted-foreground">{doc.descricao}</p>}
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(doc.criado_em)} {doc.tamanho_bytes ? `• ${formatFileSize(doc.tamanho_bytes)}` : ''}
                  </p>
                </div>
                <span className="text-purple-600 text-sm flex-shrink-0">↓</span>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
