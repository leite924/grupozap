'use client'

import { useState } from 'react'
import { Plus, X, ShoppingBag, MessageCircle } from 'lucide-react'
import {
  publicarClassificado,
  pausarClassificado,
  reativarClassificado,
  finalizarClassificado,
  type ClassificadoInput,
} from '@/lib/actions/classificados'

interface Anuncio {
  id: string
  tipo: string
  titulo: string
  descricao: string
  preco: number | null
  contato_whatsapp: string | null
  fotos: string[]
  status: string
  criado_em: string
  morador_id: string
  perfis: { nome: string } | null
}

const TIPO_LABEL: Record<string, { label: string; emoji: string; cls: string }> = {
  venda: { label: 'Venda', emoji: '🛒', cls: 'bg-blue-100 text-blue-700' },
  aluguel: { label: 'Aluguel', emoji: '🔑', cls: 'bg-purple-100 text-purple-700' },
  doacao: { label: 'Doação', emoji: '🎁', cls: 'bg-emerald-100 text-emerald-700' },
  troca: { label: 'Troca', emoji: '🔄', cls: 'bg-amber-100 text-amber-700' },
  servico: { label: 'Serviço', emoji: '🛠️', cls: 'bg-cyan-100 text-cyan-700' },
  achados: { label: 'Achei isso', emoji: '🔍', cls: 'bg-pink-100 text-pink-700' },
}

export function ClassificadosClient({ anuncios, userId }: { anuncios: Anuncio[]; userId: string }) {
  const [showForm, setShowForm] = useState(false)
  const [filtro, setFiltro] = useState<string>('todos')

  const filtrados = filtro === 'todos' ? anuncios : anuncios.filter((a) => a.tipo === filtro)
  const ativos = filtrados.filter((a) => a.status === 'ativo')
  const meus = filtrados.filter((a) => a.morador_id === userId && a.status !== 'ativo')

  return (
    <>
      <button
        onClick={() => setShowForm(true)}
        className="w-full h-11 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 flex items-center justify-center gap-2 mb-4"
      >
        <Plus size={16} /> Anunciar
      </button>

      <div className="flex gap-1.5 overflow-x-auto pb-1 mb-4 -mx-1 px-1">
        {['todos', ...Object.keys(TIPO_LABEL)].map((t) => {
          const ativo = filtro === t
          const meta = TIPO_LABEL[t]
          return (
            <button
              key={t}
              onClick={() => setFiltro(t)}
              className={`flex-shrink-0 text-xs font-semibold h-8 px-3 rounded-full border ${
                ativo
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-card border-border text-muted-foreground hover:border-purple-300'
              }`}
            >
              {meta?.emoji ?? '✨'} {t === 'todos' ? 'Todos' : meta?.label ?? t}
            </button>
          )
        })}
      </div>

      {ativos.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <ShoppingBag className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhum anúncio ativo</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ativos.map((a) => (
            <Card key={a.id} a={a} userId={userId} />
          ))}
        </div>
      )}

      {meus.length > 0 && (
        <div className="mt-8">
          <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
            Meus anúncios pausados/finalizados
          </p>
          <div className="space-y-2">
            {meus.map((a) => (
              <Card key={a.id} a={a} userId={userId} compact />
            ))}
          </div>
        </div>
      )}

      {showForm && <FormAnuncio onClose={() => setShowForm(false)} />}
    </>
  )
}

function Card({ a, userId, compact }: { a: Anuncio; userId: string; compact?: boolean }) {
  const meta = TIPO_LABEL[a.tipo] ?? TIPO_LABEL.venda
  const meu = a.morador_id === userId

  function whatsappLink() {
    if (!a.contato_whatsapp) return null
    const phone = a.contato_whatsapp.replace(/\D/g, '')
    const msg = encodeURIComponent(`Olá! Vi seu anúncio "${a.titulo}" no condomínio.`)
    return `https://wa.me/55${phone}?text=${msg}`
  }
  const link = whatsappLink()

  return (
    <div className={`bg-card rounded-xl border border-border shadow-sm overflow-hidden ${compact ? '' : ''}`}>
      {!compact && a.fotos[0] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.fotos[0]} alt={a.titulo} loading="lazy" className="w-full h-40 object-cover" />
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${meta.cls}`}>
            {meta.emoji} {meta.label}
          </span>
          {a.status !== 'ativo' && (
            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-gray-200 text-gray-700 capitalize">
              {a.status}
            </span>
          )}
        </div>
        <p className="text-sm font-semibold text-foreground line-clamp-2">{a.titulo}</p>
        {!compact && (
          <p className="text-xs text-muted-foreground line-clamp-3 mt-1">{a.descricao}</p>
        )}
        {a.preco !== null && a.preco !== undefined && (
          <p className="text-base font-bold text-purple-700 mt-2">
            R$ {Number(a.preco).toFixed(2)}
          </p>
        )}
        <p className="text-[10px] text-muted-foreground mt-2">
          Por {a.perfis?.nome ?? '—'} · {new Date(a.criado_em).toLocaleDateString('pt-BR')}
        </p>

        <div className="flex gap-1.5 mt-3">
          {link && a.status === 'ativo' && !meu && (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="flex-1 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 flex items-center justify-center gap-1"
            >
              <MessageCircle size={12} /> WhatsApp
            </a>
          )}
          {meu && (
            <>
              {a.status === 'ativo' && (
                <button
                  onClick={async () => await pausarClassificado(a.id)}
                  className="flex-1 h-9 rounded-lg border border-border bg-background text-foreground text-xs font-semibold"
                >
                  Pausar
                </button>
              )}
              {a.status === 'pausado' && (
                <button
                  onClick={async () => await reativarClassificado(a.id)}
                  className="flex-1 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                >
                  Reativar
                </button>
              )}
              {a.status !== 'finalizado' && (
                <button
                  onClick={async () => await finalizarClassificado(a.id)}
                  className="flex-1 h-9 rounded-lg border border-border bg-background text-foreground text-xs font-semibold"
                >
                  Finalizar
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FormAnuncio({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [tipo, setTipo] = useState<ClassificadoInput['tipo']>('venda')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: ClassificadoInput = {
        tipo,
        titulo: String(fd.get('titulo')),
        descricao: String(fd.get('descricao')),
        preco: fd.get('preco') ? Number(fd.get('preco')) : undefined,
        contato_whatsapp: (fd.get('whatsapp') as string) || undefined,
      }
      await publicarClassificado(data)
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-auto">
      <div className="bg-card rounded-t-xl sm:rounded-xl shadow-xl w-full max-w-md max-h-[95vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
          <h2 className="text-lg font-semibold text-foreground">Novo anúncio</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Tipo</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(TIPO_LABEL).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTipo(k as ClassificadoInput['tipo'])}
                  className={`h-10 rounded-lg text-xs font-semibold border transition ${
                    tipo === k
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-background border-border hover:border-purple-300'
                  }`}
                >
                  {v.emoji} {v.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Título</label>
            <input
              name="titulo"
              required
              maxLength={80}
              placeholder="Ex.: Sofá 3 lugares semi-novo"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Descrição</label>
            <textarea
              name="descricao"
              required
              rows={4}
              placeholder="Detalhes, condições, dimensões..."
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          {tipo !== 'doacao' && tipo !== 'achados' && (
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Preço (R$)
              </label>
              <input
                name="preco"
                type="number"
                step="0.01"
                placeholder="0,00"
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              WhatsApp para contato (opcional)
            </label>
            <input
              name="whatsapp"
              type="tel"
              placeholder="(11) 99999-9999"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
            />
          </div>

          {erro && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {erro}
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-lg border border-border bg-background text-foreground text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="flex-1 h-11 rounded-lg bg-purple-600 text-white text-sm font-semibold disabled:opacity-50"
            >
              {enviando ? 'Publicando...' : 'Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
