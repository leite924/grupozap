'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, Check, ArrowRight } from 'lucide-react'
import { createClient } from '@condoos/supabase/client'
import { selecionarCondominio } from '@/lib/actions/admin-multi'

interface Condominio {
  id: string
  nome: string
  slug: string
  cidade: string | null
  estado: string | null
  plano: string
  logo_url: string | null
  ativo: boolean
}

const PLANO_BADGE: Record<string, string> = {
  essencial: 'bg-gray-100 text-gray-700',
  pro: 'bg-blue-100 text-blue-700',
  enterprise: 'bg-purple-100 text-purple-700',
}

export function CondominioCard({
  condominio,
  ativo,
  isSuperadmin,
}: {
  condominio: Condominio
  ativo: boolean
  isSuperadmin: boolean
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)

  async function entrar() {
    setErro(null)
    startTransition(async () => {
      try {
        const res = await selecionarCondominio(condominio.id)
        if (res.needsRefresh) {
          // Atualiza JWT com novo app_metadata
          const supabase = createClient()
          await supabase.auth.refreshSession()
        }
        router.push('/sindico/dashboard')
        router.refresh()
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Erro')
      }
    })
  }

  return (
    <div
      className={`bg-card rounded-xl border shadow-sm p-5 transition ${
        ativo ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-border hover:border-emerald-300'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
            {condominio.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={condominio.logo_url} alt="" className="h-full w-full object-cover rounded-xl" />
            ) : (
              <Building2 size={22} />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{condominio.nome}</p>
            <p className="text-xs text-muted-foreground">
              {condominio.cidade ? `${condominio.cidade}, ${condominio.estado ?? ''}` : condominio.slug}
            </p>
          </div>
        </div>
        {ativo && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-600 text-white inline-flex items-center gap-1">
            <Check size={10} /> ATIVO
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${PLANO_BADGE[condominio.plano] ?? ''}`}
        >
          {condominio.plano}
        </span>
        {!condominio.ativo && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700">
            Inativo
          </span>
        )}
      </div>

      <button
        onClick={entrar}
        disabled={pending || !condominio.ativo}
        className={`w-full h-10 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50 ${
          ativo
            ? 'bg-emerald-700 text-white hover:bg-emerald-800'
            : 'bg-foreground text-background hover:opacity-90'
        }`}
      >
        {pending ? 'Carregando...' : ativo ? 'Continuar' : 'Acessar este condomínio'}
        <ArrowRight size={14} />
      </button>

      {isSuperadmin && (
        <p className="text-[10px] text-muted-foreground mt-2 text-center">
          (acesso superadmin — não precisa de vínculo)
        </p>
      )}

      {erro && (
        <p className="text-xs text-red-600 mt-2">{erro}</p>
      )}
    </div>
  )
}
