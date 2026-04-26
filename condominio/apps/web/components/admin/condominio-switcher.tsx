'use client'

import { useState, useTransition, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronsUpDown, Check, Building2 } from 'lucide-react'
import { createClient } from '@condoos/supabase/client'
import { selecionarCondominio } from '@/lib/actions/admin-multi'

interface Condominio {
  id: string
  nome: string
  cidade: string | null
  estado: string | null
}

interface Props {
  condominios: Condominio[]
  activeId: string | null
}

export function CondominioSwitcher({ condominios, activeId }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const ref = useRef<HTMLDivElement>(null)

  const ativo = condominios.find((c) => c.id === activeId)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function escolher(id: string) {
    setOpen(false)
    startTransition(async () => {
      try {
        const res = await selecionarCondominio(id)
        if (res.needsRefresh) {
          const supabase = createClient()
          await supabase.auth.refreshSession()
        }
        router.refresh()
      } catch (e) {
        console.error(e)
      }
    })
  }

  if (condominios.length === 0) return null

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={pending}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-border bg-background hover:bg-muted transition text-left disabled:opacity-50"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Building2 size={14} className="text-muted-foreground flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">
              {ativo?.nome ?? 'Selecionar condomínio'}
            </p>
            {ativo?.cidade && (
              <p className="text-[10px] text-muted-foreground truncate">
                {ativo.cidade}, {ativo.estado}
              </p>
            )}
          </div>
        </div>
        <ChevronsUpDown size={12} className="text-muted-foreground flex-shrink-0" />
      </button>

      {open && (
        <div className="absolute z-30 left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg overflow-hidden max-h-72 overflow-y-auto">
          {condominios.map((c) => (
            <button
              key={c.id}
              onClick={() => escolher(c.id)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 hover:bg-muted transition text-left"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground truncate">{c.nome}</p>
                {c.cidade && (
                  <p className="text-[10px] text-muted-foreground truncate">
                    {c.cidade}, {c.estado}
                  </p>
                )}
              </div>
              {c.id === activeId && (
                <Check size={14} className="text-emerald-600 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
