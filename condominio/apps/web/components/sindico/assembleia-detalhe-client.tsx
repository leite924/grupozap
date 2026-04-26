'use client'

import { useState } from 'react'
import { Plus, X, Users } from 'lucide-react'
import { adicionarPauta } from '@/lib/actions/assembleias'

interface OpcaoPauta {
  id: string
  ordem: number
  texto: string
}

interface Pauta {
  id: string
  ordem: number
  titulo: string
  descricao: string | null
  permite_abstencao: boolean
  exige_maioria: string
  encerrada: boolean
  opcoes_pauta: OpcaoPauta[]
}

interface Voto {
  pauta_id: string
  opcao_id: string | null
  abstencao: boolean
}

interface Presenca {
  perfil_id: string
  presenca_em: string
  perfis: { nome: string } | null
}

interface Assembleia {
  id: string
  titulo: string
  status: string
  quorum_minimo: number
}

interface Props {
  assembleia: Assembleia
  pautas: Pauta[]
  votos: Voto[]
  presencas: Presenca[]
}

export function AssembleiaDetalheClient({ assembleia, pautas, votos, presencas }: Props) {
  const [showForm, setShowForm] = useState(false)

  const presentes = presencas.length
  const quorumAtingido = presentes >= assembleia.quorum_minimo

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Status" value={assembleia.status.replace('_', ' ')} />
        <Stat
          label="Presentes"
          value={`${presentes} / ${assembleia.quorum_minimo}`}
          color={quorumAtingido ? 'text-emerald-600' : 'text-amber-600'}
        />
        <Stat label="Pautas" value={String(pautas.length)} />
      </div>

      {/* Presença */}
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-3 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Users size={14} /> Lista de presença
          </h2>
          <span className="text-xs text-muted-foreground">{presentes}</span>
        </div>
        <div className="px-6 py-3">
          {presencas.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">Nenhum check-in registrado</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {presencas.map((p) => (
                <div
                  key={p.perfil_id}
                  className="text-xs px-3 py-2 rounded-lg bg-muted/50 flex items-center justify-between"
                >
                  <span className="text-foreground">{p.perfis?.nome ?? '—'}</span>
                  <span className="text-muted-foreground font-mono">
                    {new Date(p.presenca_em).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pautas */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Pautas / Deliberações</h2>
        <button
          onClick={() => setShowForm(true)}
          className="h-9 px-3 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 flex items-center gap-1.5"
        >
          <Plus size={14} /> Nova pauta
        </button>
      </div>

      <div className="space-y-3">
        {pautas.length === 0 && (
          <p className="text-center py-12 text-sm text-muted-foreground bg-card rounded-xl border border-border">
            Nenhuma pauta cadastrada — adicione deliberações para abrir a votação
          </p>
        )}
        {pautas.map((p) => {
          const votosPauta = votos.filter((v) => v.pauta_id === p.id)
          const totalVotos = votosPauta.length
          const abstencoes = votosPauta.filter((v) => v.abstencao).length
          return (
            <div key={p.id} className="bg-card rounded-xl border border-border shadow-sm p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground">Pauta {p.ordem + 1}</p>
                  <h3 className="text-base font-semibold text-foreground">{p.titulo}</h3>
                  {p.descricao && (
                    <p className="text-sm text-muted-foreground mt-1">{p.descricao}</p>
                  )}
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground">
                  Maioria {p.exige_maioria.replace('_', '/')}
                </span>
              </div>

              <div className="space-y-1.5">
                {p.opcoes_pauta
                  .sort((a, b) => a.ordem - b.ordem)
                  .map((o) => {
                    const count = votosPauta.filter((v) => v.opcao_id === o.id).length
                    const pct = totalVotos > 0 ? (count / totalVotos) * 100 : 0
                    return (
                      <div key={o.id} className="relative">
                        <div className="flex items-center justify-between text-xs px-3 py-2 rounded-lg border border-border bg-muted/30 relative overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-primary/10"
                            style={{ width: `${pct}%` }}
                          />
                          <span className="relative font-medium text-foreground">{o.texto}</span>
                          <span className="relative text-muted-foreground font-mono">
                            {count} ({pct.toFixed(0)}%)
                          </span>
                        </div>
                      </div>
                    )
                  })}
                {p.permite_abstencao && (
                  <div className="text-xs text-muted-foreground px-3 py-1">
                    {abstencoes} abstenção(ões)
                  </div>
                )}
                <div className="text-xs text-muted-foreground pt-1 font-mono">
                  Total: {totalVotos} voto(s)
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showForm && <FormPauta assembleiaId={assembleia.id} onClose={() => setShowForm(false)} />}
    </div>
  )
}

function FormPauta({ assembleiaId, onClose }: { assembleiaId: string; onClose: () => void }) {
  const [opcoes, setOpcoes] = useState<string[]>(['Sim', 'Não'])
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      await adicionarPauta({
        assembleia_id: assembleiaId,
        titulo: String(fd.get('titulo')),
        descricao: (fd.get('descricao') as string) || undefined,
        permite_abstencao: fd.get('permite_abstencao') === 'on',
        exige_maioria: fd.get('exige_maioria') as 'simples' | 'absoluta' | '2_3' | '3_4',
        opcoes: opcoes.filter((o) => o.trim()),
      })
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
          <h2 className="text-lg font-semibold text-foreground">Nova pauta</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Título da deliberação
            </label>
            <input
              name="titulo"
              required
              placeholder="Ex.: Aprovação da reforma da fachada"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Detalhes</label>
            <textarea
              name="descricao"
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Maioria exigida
            </label>
            <select
              name="exige_maioria"
              defaultValue="simples"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="simples">Simples (50% + 1 dos presentes)</option>
              <option value="absoluta">Absoluta (50% + 1 de TODOS condôminos)</option>
              <option value="2_3">2/3 dos presentes</option>
              <option value="3_4">3/4 dos presentes</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Opções de voto</label>
            <div className="space-y-2 mt-1">
              {opcoes.map((o, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={o}
                    onChange={(e) => {
                      const novo = [...opcoes]
                      novo[i] = e.target.value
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
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="permite_abstencao" defaultChecked />
            Permitir abstenção
          </label>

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
              {enviando ? 'Salvando...' : 'Adicionar pauta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className={`text-xl font-bold mt-1 capitalize ${color ?? 'text-foreground'}`}>{value}</p>
    </div>
  )
}
