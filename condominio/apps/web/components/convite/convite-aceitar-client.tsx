'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, Check, AlertTriangle, LogIn } from 'lucide-react'
import { createClient } from '@condoos/supabase/client'
import { aceitarConvite } from '@/lib/actions/admin-multi'

interface Convite {
  id: string
  condominio_id: string
  email: string
  mensagem: string | null
  expira_em: string
  aceito_em: string | null
  cancelado_em: string | null
  condominios: { nome: string; slug: string; cidade: string | null; estado: string | null } | null
}

export function ConviteAceitarClient({
  token,
  convite,
  userEmail,
}: {
  token: string
  convite: Convite | null
  userEmail: string | null
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const [aceito, setAceito] = useState(false)

  if (!convite) {
    return (
      <div className="text-center">
        <AlertTriangle className="mx-auto text-amber-500 mb-3" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Convite inválido</h1>
        <p className="text-sm text-gray-600">
          Este convite não foi encontrado ou está expirado. Solicite um novo convite ao síndico.
        </p>
      </div>
    )
  }

  if (convite.aceito_em) {
    return (
      <div className="text-center">
        <Check className="mx-auto text-emerald-500 mb-3" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Convite já aceito</h1>
        <p className="text-sm text-gray-600">
          Este convite já foi utilizado em{' '}
          {new Date(convite.aceito_em).toLocaleDateString('pt-BR')}.
        </p>
        <a
          href="/admin/condominios"
          className="inline-block mt-4 h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
        >
          Ir para meus condomínios
        </a>
      </div>
    )
  }

  if (convite.cancelado_em) {
    return (
      <div className="text-center">
        <AlertTriangle className="mx-auto text-red-500 mb-3" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Convite cancelado</h1>
        <p className="text-sm text-gray-600">Este convite foi cancelado pelo síndico.</p>
      </div>
    )
  }

  if (new Date(convite.expira_em) < new Date()) {
    return (
      <div className="text-center">
        <AlertTriangle className="mx-auto text-amber-500 mb-3" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Convite expirado</h1>
        <p className="text-sm text-gray-600">
          Este convite expirou em {new Date(convite.expira_em).toLocaleDateString('pt-BR')}.
        </p>
      </div>
    )
  }

  if (aceito) {
    return (
      <div className="text-center">
        <Check className="mx-auto text-emerald-500 mb-3" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Convite aceito!</h1>
        <p className="text-sm text-gray-600 mb-4">
          Você agora administra <strong>{convite.condominios?.nome}</strong>.
        </p>
        <button
          onClick={async () => {
            const supabase = createClient()
            await supabase.auth.refreshSession()
            router.push('/sindico/dashboard')
            router.refresh()
          }}
          className="w-full h-11 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
        >
          Acessar painel
        </button>
      </div>
    )
  }

  const emailMatch = userEmail?.toLowerCase() === convite.email.toLowerCase()

  return (
    <>
      <div className="text-center mb-6">
        <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-3">
          <Building2 size={28} />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Convite para administrar</h1>
        <p className="text-base font-semibold text-gray-700">
          {convite.condominios?.nome ?? 'Condomínio'}
        </p>
        {convite.condominios?.cidade && (
          <p className="text-xs text-gray-500">
            {convite.condominios.cidade}, {convite.condominios.estado}
          </p>
        )}
      </div>

      {convite.mensagem && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mb-4 rounded">
          <p className="text-sm text-gray-700">"{convite.mensagem}"</p>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs space-y-1">
        <p className="text-gray-500">
          Convite enviado para: <strong className="text-gray-900">{convite.email}</strong>
        </p>
        <p className="text-gray-500">
          Expira em: {new Date(convite.expira_em).toLocaleDateString('pt-BR')}
        </p>
      </div>

      {!userEmail ? (
        <a
          href={`/login?redirect=/convite/${token}`}
          className="w-full h-11 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 flex items-center justify-center gap-2"
        >
          <LogIn size={16} /> Faça login para aceitar
        </a>
      ) : !emailMatch ? (
        <>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
            <p className="text-sm text-amber-800">
              <strong>Atenção:</strong> você está logado como <strong>{userEmail}</strong>, mas este
              convite é para <strong>{convite.email}</strong>. Faça login com o e-mail correto.
            </p>
          </div>
          <a
            href={`/login?redirect=/convite/${token}`}
            className="w-full h-11 rounded-lg bg-gray-700 text-white text-sm font-bold hover:bg-gray-800 flex items-center justify-center gap-2"
          >
            <LogIn size={16} /> Trocar de conta
          </a>
        </>
      ) : (
        <button
          onClick={() => {
            setErro(null)
            startTransition(async () => {
              try {
                await aceitarConvite(token)
                setAceito(true)
              } catch (e) {
                setErro(e instanceof Error ? e.message : 'Erro ao aceitar')
              }
            })
          }}
          disabled={pending}
          className="w-full h-11 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Check size={16} /> {pending ? 'Aceitando...' : 'Aceitar convite'}
        </button>
      )}

      {erro && (
        <p className="text-xs text-red-600 mt-3 text-center">{erro}</p>
      )}
    </>
  )
}
