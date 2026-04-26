'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@condoos/supabase/client'

interface DemoAccount {
  label: string
  role: string
  email: string
  password: string
  panel: string
  color: string
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    label: 'Admin SaaS',
    role: 'superadmin',
    email: 'super@condoos.com.br',
    password: 'Super@2026',
    panel: '/superadmin',
    color: 'bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200',
  },
  {
    label: 'Admin Condomínio',
    role: 'admin',
    email: 'admin@condoos.com.br',
    password: 'Admin@2026',
    panel: '/admin',
    color: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200',
  },
  {
    label: 'Síndico',
    role: 'sindico',
    email: 'sindico@aurora.com.br',
    password: 'Sindico@2026',
    panel: '/sindico',
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200',
  },
  {
    label: 'Porteiro',
    role: 'porteiro',
    email: 'porteiro@aurora.com.br',
    password: 'Porteiro@2026',
    panel: '/portaria',
    color: 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200 border-cyan-200',
  },
  {
    label: 'Morador',
    role: 'morador',
    email: 'morador@aurora.com.br',
    password: 'Morador@2026',
    panel: '/morador',
    color: 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200',
  },
]

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-gray-500 text-center py-8">Carregando...</div>}>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autoLoginRole, setAutoLoginRole] = useState<string | null>(null)

  const supabase = createClient()

  async function signIn(e: string, p: string) {
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email: e, password: p })
    if (error) {
      setError('Email ou senha inválidos. Rode `npm run seed:users` para criar as contas demo.')
      setLoading(false)
      setAutoLoginRole(null)
      return
    }
    router.push(redirect)
    router.refresh()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await signIn(email, password)
  }

  function preencher(account: DemoAccount) {
    setEmail(account.email)
    setPassword(account.password)
    setError(null)
  }

  async function entrarComo(account: DemoAccount) {
    setEmail(account.email)
    setPassword(account.password)
    setAutoLoginRole(account.role)
    await signIn(account.email, account.password)
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="seu@email.com"
            className="w-full h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Senha
            </label>
            <a href="/recuperar-senha" className="text-xs text-blue-600 hover:underline">
              Esqueceu a senha?
            </a>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      {/* ====================================================== */}
      {/* CONTAS DEMO — só ambiente de desenvolvimento/homolog. */}
      {/* ====================================================== */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Acesso rápido — Contas demo
          </p>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
            DEV
          </span>
        </div>
        <p className="text-[11px] text-gray-500 mb-3 leading-relaxed">
          Clique em <strong>Entrar</strong> para logar direto, ou em <strong>Preencher</strong> para
          apenas popular os campos.
        </p>
        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <div
              key={acc.role}
              className={`flex items-center gap-2 p-2.5 rounded-lg border ${acc.color} transition`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold leading-tight">{acc.label}</p>
                <p className="text-[10px] opacity-75 font-mono truncate">{acc.email}</p>
              </div>
              <button
                type="button"
                onClick={() => preencher(acc)}
                disabled={loading}
                className="text-[11px] font-semibold px-2.5 py-1 rounded bg-white/70 hover:bg-white border border-current/20 disabled:opacity-50"
              >
                Preencher
              </button>
              <button
                type="button"
                onClick={() => entrarComo(acc)}
                disabled={loading}
                className="text-[11px] font-bold px-2.5 py-1 rounded bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50 flex items-center gap-1 min-w-[60px] justify-center"
              >
                {loading && autoLoginRole === acc.role ? (
                  <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  'Entrar'
                )}
              </button>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-gray-400 mt-3 text-center">
          Senhas: <code className="font-mono">Role@2026</code> (ex.: <code>Sindico@2026</code>)
        </p>
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        Primeiro acesso? Entre em contato com o seu síndico ou administradora.
      </p>
    </div>
  )
}
