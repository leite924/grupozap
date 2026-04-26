import { createClient } from '@condoos/supabase/server'
import { Search } from 'lucide-react'

export const metadata = { title: 'Achados & Perdidos' }

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  encontrado: { label: 'Disponível', cls: 'bg-emerald-100 text-emerald-700' },
  devolvido: { label: 'Devolvido', cls: 'bg-gray-100 text-gray-700' },
  descartado: { label: 'Descartado', cls: 'bg-red-100 text-red-700' },
}

export default async function MoradorAchadosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: itens } = await supabase
    .from('achados_perdidos')
    .select('id, titulo, descricao, local_encontro, encontrado_em, status, foto_url')
    .eq('status', 'encontrado')
    .order('encontrado_em', { ascending: false })

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Achados & Perdidos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Itens encontrados pela portaria — venha retirar na recepção.
        </p>
      </div>

      {!itens || itens.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Search className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhum item disponível no momento</p>
        </div>
      ) : (
        <div className="space-y-3">
          {itens.map((it) => {
            const item = it as {
              id: string
              titulo: string
              descricao: string | null
              local_encontro: string | null
              encontrado_em: string
              status: string
              foto_url: string | null
            }
            const s = STATUS_LABEL[item.status]
            return (
              <div key={item.id} className="bg-card rounded-xl border border-border shadow-sm p-4">
                {item.foto_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.foto_url}
                    alt={item.titulo}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.titulo}</p>
                    {item.descricao && (
                      <p className="text-xs text-muted-foreground mt-1">{item.descricao}</p>
                    )}
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${s.cls}`}>
                    {s.label}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">
                  {item.local_encontro && `📍 ${item.local_encontro} · `}
                  Encontrado em {new Date(item.encontrado_em).toLocaleDateString('pt-BR')}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
