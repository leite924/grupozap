'use client'

import { useState } from 'react'
import { Plus, X, Play, Square } from 'lucide-react'
import {
  criarEnquete,
  publicarEnquete,
  encerrarEnquete,
  type EnqueteInput,
} from '@/lib/actions/enquetes'

interface OpcaoEnquete {
  id: string
  ordem: number
  texto: string
}
interface Enquete {
  id: string
  titulo: string
  pergunta: string
  status: 'rascunho' | 'aberta' | 'encerrada'
  multipla_escolha: boolean
  anonima: boolean
  publica_resultado: boolean
  inicia_em: string
  encerra_em: string | null
  opcoes_enquete: OpcaoEnquete[]
}

const STATUS_CLS: Record<string, string> = {
  rascunho: 'bg-gray-100 text-gray-700',
  aberta: 'bg-emerald-100 text-emerald-700',
  encerrada: 'bg-amber-100 text-amber-700',
}

export function EnquetesClient({
  enquetes,
  votos,
}: {
  enquetes: Enquete[]
  votos: Array<{ enquete_id: string; opcao_id: string }>
}) {
  const [showForm, setShowForm] = useState(false)

  return (
    <>
      <div className="mb-4">
        <button
          onClick={() => setShowForm(true)}
          className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus size={16} /> Nova enquete
        </button>
      </div>

      <div className="grid gap-3">
        {enquetes.length === 0 && (
          <p className="text-center py-12 text-sm text-muted-foreground bg-card rounded-xl border border-border">
            Nenhuma enquete criada
          </p>
        )}
        {enquetes.map((e) => {
          const votosEnq = votos.filter((v) => v.enquete_id === e.id)
          const total = votosEnq.length
          return (
            <div key={e.id} className="bg-card rounded-xl border border-border shadow-sm p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-foreground">{e.titulo}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${STATUS_CLS[e.status]}`}>
                      {e.status}
                    </span>
                    {e.anonima && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">
                        Anônima
                      </span>
                    )}
                    {e.multipla_escolha && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                        Múltipla escolha
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{e.pergunta}</p>
                </div>
                <div className="flex gap-1.5">
                  {e.status === 'rascunho' && (
                    <button
                      onClick={async () => {
                        if (!confirm('Publicar esta enquete? Moradores poderão votar.')) return
                        await publicarEnquete(e.id)
                      }}
                      className="text-xs h-8 px-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1.5"
                    >
                      <Play size={12} /> Publicar
                    </button>
                  )}
                  {e.status === 'aberta' && (
                    <button
                      onClick={async () => {
                        if (!confirm('Encerrar enquete?')) return
                        await encerrarEnquete(e.id)
                      }}
                      className="text-xs h-8 px-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 flex items-center gap-1.5"
                    >
                      <Square size={12} /> Encerrar
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                {e.opcoes_enquete
                  ?.sort((a, b) => a.ordem - b.ordem)
                  .map((o) => {
                    const count = votosEnq.filter((v) => v.opcao_id === o.id).length
                    const pct = total > 0 ? (count / total) * 100 : 0
                    return (
                      <div
                        key={o.id}
                        className="flex items-center justify-between text-xs px-3 py-2 rounded-lg border border-border bg-muted/30 relative overflow-hidden"
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-primary/10"
                          style={{ width: `${pct}%` }}
                        />
                        <span className="relative font-medium text-foreground">{o.texto}</span>
                        <span className="relative text-muted-foreground font-mono">
                          {count} ({pct.toFixed(0)}%)
                        </span>
                      </div>
                    )
                  })}
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-mono">{total} voto(s)</p>
            </div>
          )
        })}
      </div>

      {showForm && <FormEnquete onClose={() => setShowForm(false)} />}
    </>
  )
}

function FormEnquete({ onClose }: { onClose: () => void }) {
  const [opcoes, setOpcoes] = useState<string[]>(['', ''])
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: EnqueteInput = {
        titulo: String(fd.get('titulo')),
        pergunta: String(fd.get('pergunta')),
        descricao: (fd.get('descricao') as string) || undefined,
        multipla_escolha: fd.get('multipla_escolha') === 'on',
        anonima: fd.get('anonima') === 'on',
        publica_resultado: fd.get('publica_resultado') === 'on',
        encerra_em: (fd.get('encerra_em') as string) || undefined,
        opcoes: opcoes.filter((o) => o.trim()),
      }
      if (data.opcoes.length < 2) {
        setErro('Adicione pelo menos 2 opções')
        setEnviando(false)
        return
      }
      await criarEnquete(data)
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-auto">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg my-8">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Nova enquete</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <Field label="Título" name="titulo" required />
          <Field label="Pergunta" name="pergunta" required />
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Detalhes (opcional)
            </label>
            <textarea
              name="descricao"
              rows={2}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Opções</label>
            <div className="space-y-2 mt-1">
              {opcoes.map((o, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={o}
                    onChange={(ev) => {
                      const novo = [...opcoes]
                      novo[i] = ev.target.value
                      setOpcoes(novo)
                    }}
                    placeholder={`Opção ${i + 1}`}
                    className="flex-1 h-9 rounded-lg border border-border bg-background px-3 text-sm"
                  />
                  {opcoes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setOpcoes(opcoes.filter((_, j) => j !== i))}
                      className="text-muted-foreground hover:text-red-600 px-2"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setOpcoes([...opcoes, ''])}
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                <Plus size={12} /> Adicionar opção
              </button>
            </div>
          </div>
          <Field label="Encerra em (opcional)" name="encerra_em" type="datetime-local" />
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="multipla_escolha" /> Permitir múltipla escolha
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="anonima" /> Voto anônimo
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="publica_resultado" defaultChecked /> Mostrar resultado em
              tempo real aos moradores
            </label>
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
              {enviando ? 'Salvando...' : 'Criar enquete'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      <input
        {...props}
        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  )
}
