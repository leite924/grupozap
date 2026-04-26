'use client'

import { useState } from 'react'
import { Plus, X, Vote, Play, Square, ExternalLink, Video } from 'lucide-react'
import {
  criarAssembleia,
  abrirAssembleia,
  encerrarAssembleia,
  type AssembleiaInput,
} from '@/lib/actions/assembleias'

interface Assembleia {
  id: string
  titulo: string
  descricao: string | null
  modalidade: 'presencial' | 'virtual' | 'hibrida'
  status: 'agendada' | 'em_andamento' | 'encerrada' | 'cancelada'
  data_inicio: string
  data_fim: string | null
  link_video: string | null
  local: string | null
  quorum_minimo: number
  ata_url: string | null
  edital_url: string | null
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  agendada: { label: 'Agendada', cls: 'bg-amber-100 text-amber-700' },
  em_andamento: { label: 'Em andamento', cls: 'bg-emerald-100 text-emerald-700 animate-pulse' },
  encerrada: { label: 'Encerrada', cls: 'bg-gray-100 text-gray-700' },
  cancelada: { label: 'Cancelada', cls: 'bg-red-100 text-red-700' },
}

const MODALIDADE_LABEL: Record<string, string> = {
  presencial: 'Presencial',
  virtual: 'Virtual',
  hibrida: 'Híbrida',
}

export function AssembleiasClient({ assembleias }: { assembleias: Assembleia[] }) {
  const [showForm, setShowForm] = useState(false)

  return (
    <>
      <div className="mb-4">
        <button
          onClick={() => setShowForm(true)}
          className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus size={16} /> Nova assembleia
        </button>
      </div>

      <div className="grid gap-3">
        {assembleias.length === 0 && (
          <p className="text-center py-12 text-sm text-muted-foreground bg-card rounded-xl border border-border">
            Nenhuma assembleia cadastrada
          </p>
        )}
        {assembleias.map((a) => {
          const s = STATUS_LABEL[a.status]
          return (
            <div key={a.id} className="bg-card rounded-xl border border-border shadow-sm p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-semibold text-foreground">{a.titulo}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${s.cls}`}>
                      {s.label}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground">
                      {MODALIDADE_LABEL[a.modalidade]}
                    </span>
                  </div>
                  {a.descricao && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{a.descricao}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>📅 {new Date(a.data_inicio).toLocaleString('pt-BR')}</span>
                    {a.local && <span>📍 {a.local}</span>}
                    {a.link_video && (
                      <a
                        href={a.link_video}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <ExternalLink size={11} /> Vídeo
                      </a>
                    )}
                    <span>Quórum mín. {a.quorum_minimo}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  {a.status === 'agendada' && (
                    <button
                      onClick={async () => {
                        if (!confirm('Abrir votação para esta assembleia?')) return
                        await abrirAssembleia(a.id)
                      }}
                      className="text-xs h-8 px-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1.5"
                    >
                      <Play size={12} /> Abrir
                    </button>
                  )}
                  {a.status === 'em_andamento' && (
                    <>
                      <a
                        href={`/sindico/assembleias/${a.id}/reuniao`}
                        className="text-xs h-8 px-3 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-700 flex items-center gap-1.5"
                      >
                        <Video size={12} /> Reunião
                      </a>
                      <button
                        onClick={async () => {
                          if (!confirm('Encerrar assembleia? Os votos serão consolidados.')) return
                          await encerrarAssembleia(a.id)
                        }}
                        className="text-xs h-8 px-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 flex items-center gap-1.5"
                      >
                        <Square size={12} /> Encerrar
                      </button>
                    </>
                  )}
                  <a
                    href={`/sindico/assembleias/${a.id}`}
                    className="text-xs h-8 px-3 rounded-lg border border-border bg-background text-foreground font-semibold hover:bg-muted flex items-center gap-1.5"
                  >
                    <Vote size={12} /> Detalhes
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showForm && <FormAssembleia onClose={() => setShowForm(false)} />}
    </>
  )
}

function FormAssembleia({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: AssembleiaInput = {
        titulo: String(fd.get('titulo')),
        descricao: (fd.get('descricao') as string) || undefined,
        pauta: (fd.get('pauta') as string) || undefined,
        modalidade: fd.get('modalidade') as AssembleiaInput['modalidade'],
        link_video: (fd.get('link_video') as string) || undefined,
        local: (fd.get('local') as string) || undefined,
        data_inicio: String(fd.get('data_inicio')),
        data_fim: (fd.get('data_fim') as string) || undefined,
        quorum_minimo: Number(fd.get('quorum_minimo') ?? 1),
        edital_url: (fd.get('edital_url') as string) || undefined,
      }
      await criarAssembleia(data)
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-auto">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl my-8">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Nova assembleia</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <Field label="Título" name="titulo" required />
          <Field label="Descrição" name="descricao" />
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Pauta</label>
            <textarea
              name="pauta"
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Modalidade
              </label>
              <select
                name="modalidade"
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="presencial">Presencial</option>
                <option value="virtual">Virtual</option>
                <option value="hibrida">Híbrida</option>
              </select>
            </div>
            <Field label="Quórum mínimo" name="quorum_minimo" type="number" defaultValue="1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Início" name="data_inicio" type="datetime-local" required />
            <Field label="Fim (opcional)" name="data_fim" type="datetime-local" />
          </div>
          <Field label="Local" name="local" placeholder="Salão de festas" />
          <Field label="Link de vídeo (Zoom/Meet)" name="link_video" type="url" />
          <Field label="URL do edital (PDF)" name="edital_url" type="url" />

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
              {enviando ? 'Salvando...' : 'Criar assembleia'}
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
