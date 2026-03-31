import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { formatDate } from '@condoos/utils/dates'
import { formatFileSize } from '@condoos/utils/formatters'

export const metadata = { title: 'Documentos — Síndico' }

export default async function SindicoDocumentosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
  if (!perfil) return null

  const { data: documentos } = await supabase
    .from('documentos')
    .select('*, perfis(nome)')
    .eq('condominio_id', perfil.condominio_id)
    .order('criado_em', { ascending: false })

  const categorias = ['convenção', 'regulamento', 'ata', 'contrato', 'financeiro', 'geral']

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Documentos"
        description="Convenção, regulamento e arquivos do condomínio"
        action={
          <button className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition">
            + Enviar Documento
          </button>
        }
      />

      <div className="flex gap-2 mb-6 flex-wrap">
        <button className="h-8 px-3 rounded-lg bg-primary text-white text-xs font-medium">Todos</button>
        {categorias.map(cat => (
          <button key={cat} className="h-8 px-3 rounded-lg border border-border text-xs font-medium capitalize hover:bg-muted transition">
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="divide-y divide-border">
          {documentos?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <div className="text-4xl mb-3">📁</div>
              Nenhum documento enviado ainda
            </div>
          )}
          {documentos?.map(doc => (
            <div key={doc.id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
              <div className="text-2xl flex-shrink-0">📄</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{doc.titulo}</p>
                {doc.descricao && <p className="text-xs text-muted-foreground">{doc.descricao}</p>}
                <p className="text-xs text-muted-foreground mt-0.5">
                  Por {(doc.perfis as { nome: string } | null)?.nome} • {formatDate(doc.criado_em)}
                  {doc.tamanho_bytes ? ` • ${formatFileSize(doc.tamanho_bytes)}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs bg-muted px-2 py-0.5 rounded capitalize">{doc.categoria}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${doc.publico ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                  {doc.publico ? 'Público' : 'Privado'}
                </span>
                <a href={doc.arquivo_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                  Baixar
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
