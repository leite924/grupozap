'use client'

import { useState } from 'react'
import { Mail, X, Copy, Check, UserMinus, Send } from 'lucide-react'
import {
  convidarAdminPorEmail,
  cancelarConvite,
  removerAdmin,
} from '@/lib/actions/admin-multi'

interface Vinculo {
  admin_id: string
  ativo: boolean
  criado_em: string
  convite_aceito_em: string | null
  perfis: { id: string; nome: string; email: string | null; telefone: string | null }
}

interface Convite {
  id: string
  email: string
  criado_em: string
  expira_em: string
  aceito_em: string | null
  cancelado_em: string | null
  mensagem: string | null
}

interface Props {
  vinculos: Vinculo[]
  convites: Convite[]
}

export function AdministradorasClient({ vinculos, convites }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [linkGerado, setLinkGerado] = useState<{ email: string; link: string; enviado: boolean } | null>(
    null
  )
  const [copiado, setCopiado] = useState(false)

  const ativos = vinculos.filter((v) => v.ativo)
  const removidos = vinculos.filter((v) => !v.ativo)
  const pendentes = convites.filter((c) => !c.aceito_em && !c.cancelado_em)
  const historico = convites.filter((c) => c.aceito_em || c.cancelado_em)

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => setShowForm(true)}
          className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition flex items-center gap-2"
        >
          <Send size={16} /> Convidar administradora
        </button>
      </div>

      {/* Administradoras ativas */}
      <Section title="Administradoras vinculadas" count={ativos.length}>
        {ativos.length === 0 ? (
          <Empty>Nenhuma administradora vinculada</Empty>
        ) : (
          <div className="divide-y divide-border">
            {ativos.map((v) => (
              <div key={v.admin_id} className="flex items-center justify-between py-3 px-1">
                <div>
                  <p className="text-sm font-medium text-foreground">{v.perfis?.nome ?? '—'}</p>
                  <p className="text-xs text-muted-foreground">{v.perfis?.email ?? '—'}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Vinculada desde {new Date(v.convite_aceito_em ?? v.criado_em).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (!confirm(`Remover ${v.perfis?.nome ?? 'administradora'}?`)) return
                    await removerAdmin({ adminId: v.admin_id })
                  }}
                  className="text-sm text-red-600 hover:underline inline-flex items-center gap-1"
                >
                  <UserMinus size={14} /> Remover
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Convites pendentes */}
      <Section title="Convites pendentes" count={pendentes.length}>
        {pendentes.length === 0 ? (
          <Empty>Nenhum convite pendente</Empty>
        ) : (
          <div className="divide-y divide-border">
            {pendentes.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3 px-1">
                <div>
                  <p className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Mail size={14} className="text-muted-foreground" /> {c.email}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Enviado em {new Date(c.criado_em).toLocaleDateString('pt-BR')} · expira em{' '}
                    {new Date(c.expira_em).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (!confirm(`Cancelar convite para ${c.email}?`)) return
                    await cancelarConvite({ conviteId: c.id })
                  }}
                  className="text-sm text-amber-600 hover:underline inline-flex items-center gap-1"
                >
                  <X size={14} /> Cancelar
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Histórico (aceitos/cancelados) e removidos */}
      {(historico.length > 0 || removidos.length > 0) && (
        <Section title="Histórico" count={historico.length + removidos.length}>
          <div className="divide-y divide-border">
            {historico.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2 px-1">
                <p className="text-xs text-muted-foreground">{c.email}</p>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    c.aceito_em
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {c.aceito_em ? 'Aceito' : 'Cancelado'}
                </span>
              </div>
            ))}
            {removidos.map((v) => (
              <div key={v.admin_id} className="flex items-center justify-between py-2 px-1">
                <p className="text-xs text-muted-foreground">
                  {v.perfis?.nome} ({v.perfis?.email})
                </p>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700">
                  Removida
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {showForm && (
        <FormConvite
          onClose={() => setShowForm(false)}
          onSuccess={(r) => {
            setLinkGerado(r)
            setShowForm(false)
          }}
        />
      )}

      {linkGerado && (
        <Modal title="Convite enviado" onClose={() => setLinkGerado(null)}>
          <div className="space-y-4">
            {linkGerado.enviado ? (
              <p className="text-sm text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3">
                E-mail enviado para <strong>{linkGerado.email}</strong>. A administradora receberá o
                link de aceite.
              </p>
            ) : (
              <p className="text-sm text-amber-800 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900 rounded-lg p-3">
                <strong>Modo dev (RESEND_API_KEY não configurada):</strong> o e-mail não foi enviado
                de fato, mas o link abaixo é válido. Compartilhe manualmente com{' '}
                <strong>{linkGerado.email}</strong>:
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={linkGerado.link}
                className="flex-1 h-10 rounded-lg border border-border bg-background px-3 text-xs font-mono text-foreground"
              />
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(linkGerado.link)
                  setCopiado(true)
                  setTimeout(() => setCopiado(false), 2000)
                }}
                className="h-10 px-3 rounded-lg bg-foreground text-background text-sm font-semibold flex items-center gap-1.5"
              >
                {copiado ? <Check size={14} /> : <Copy size={14} />}
                {copiado ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function FormConvite({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: (r: { email: string; link: string; enviado: boolean }) => void
}) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const r = await convidarAdminPorEmail({
        email: String(fd.get('email')),
        mensagem: (fd.get('mensagem') as string) || undefined,
      })
      onSuccess(r)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao enviar convite')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal title="Convidar administradora" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">E-mail</label>
          <input
            name="email"
            type="email"
            required
            placeholder="administradora@exemplo.com"
            className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            Mensagem (opcional)
          </label>
          <textarea
            name="mensagem"
            rows={3}
            placeholder="Olá! Gostaria de te convidar para administrar nosso condomínio..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        {erro && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-200">
            {erro}
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-lg border border-border bg-background text-foreground text-sm font-semibold hover:bg-muted"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={enviando}
            className="flex-1 h-11 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-50"
          >
            {enviando ? 'Enviando...' : 'Enviar convite'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: React.ReactNode
}) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sm">
      <div className="px-6 py-3 border-b border-border flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <span className="text-xs text-muted-foreground">{count}</span>
      </div>
      <div className="px-6 py-2">{children}</div>
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-muted-foreground">{children}</p>
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
