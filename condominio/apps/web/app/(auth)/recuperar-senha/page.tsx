'use client'

import { useState } from 'react'
import { createClient } from '@condoos/supabase/client'

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/nova-senha`,
    })

    if (error) {
      setError('Não foi possível enviar o e-mail. Tente novamente.')
    } else {
      setSent(true)
    }

    setLoading(false)
  }

  if (sent) {
    return (
      <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
        <div className="text-4xl mb-4">📧</div>
        <h2 className="text-xl font-semibold mb-2">E-mail enviado!</h2>
        <p className="text-muted-foreground text-sm">
          Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
        </p>
        <a href="/login" className="mt-6 inline-block text-sm text-primary hover:underline">
          Voltar ao login
        </a>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
      <h2 className="text-xl font-semibold text-foreground mb-2">Recuperar senha</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Digite seu e-mail e enviaremos um link para redefinir sua senha.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="seu@email.com"
            className="w-full h-11 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
          className="w-full h-11 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition disabled:opacity-50"
        >
          {loading ? 'Enviando...' : 'Enviar link de recuperação'}
        </button>
      </form>

      <a href="/login" className="block text-center mt-4 text-sm text-muted-foreground hover:text-foreground">
        ← Voltar ao login
      </a>
    </div>
  )
}
