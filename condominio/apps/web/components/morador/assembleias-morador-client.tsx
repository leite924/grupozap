'use client'

import { useState } from 'react'
import { Calendar, MapPin, Video, FileText, CheckCircle2 } from 'lucide-react'
import { fazerCheckIn, votar } from '@/lib/actions/assembleias'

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
  encerrada: boolean
  opcoes_pauta: OpcaoPauta[]
}
interface Assembleia {
  id: string
  titulo: string
  descricao: string | null
  modalidade: string
  status: string
  data_inicio: string
  data_fim: string | null
  link_video: string | null
  local: string | null
  edital_url: string | null
  ata_url: string | null
  pautas_assembleia: Pauta[]
}

const STATUS_CLS: Record<string, { label: string; cls: string }> = {
  agendada: { label: 'Agendada', cls: 'bg-amber-100 text-amber-700' },
  em_andamento: { label: 'AO VIVO', cls: 'bg-emerald-100 text-emerald-700 animate-pulse' },
  encerrada: { label: 'Encerrada', cls: 'bg-gray-100 text-gray-700' },
  cancelada: { label: 'Cancelada', cls: 'bg-red-100 text-red-700' },
}

export function AssembleiasMoradorClient({
  assembleias,
  presencas,
  meusVotos,
}: {
  assembleias: Assembleia[]
  presencas: Array<{ assembleia_id: string }>
  meusVotos: Array<{ pauta_id: string; opcao_id: string | null; abstencao: boolean }>
}) {
  return (
    <div className="space-y-3">
      {assembleias.length === 0 && (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Calendar className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhuma assembleia</p>
        </div>
      )}
      {assembleias.map((a) => {
        const presente = presencas.some((p) => p.assembleia_id === a.id)
        return (
          <AssembleiaCard
            key={a.id}
            assembleia={a}
            presente={presente}
            meusVotos={meusVotos}
          />
        )
      })}
    </div>
  )
}

function AssembleiaCard({
  assembleia: a,
  presente,
  meusVotos,
}: {
  assembleia: Assembleia
  presente: boolean
  meusVotos: Array<{ pauta_id: string; opcao_id: string | null; abstencao: boolean }>
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const s = STATUS_CLS[a.status]
  const aberta = a.status === 'em_andamento'

  async function checkIn() {
    setEnviando(true)
    setErro(null)
    try {
      await fazerCheckIn(a.id)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  async function emVotar(pautaId: string, opcaoId: string | null, abstencao: boolean) {
    try {
      await votar({ pauta_id: pautaId, opcao_id: opcaoId ?? undefined, abstencao })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    }
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{a.titulo}</p>
          {a.descricao && <p className="text-xs text-muted-foreground mt-1">{a.descricao}</p>}
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${s.cls}`}>
          {s.label}
        </span>
      </div>

      <div className="text-[11px] text-muted-foreground space-y-0.5 mb-3">
        <p className="flex items-center gap-1">
          <Calendar size={11} /> {new Date(a.data_inicio).toLocaleString('pt-BR')}
        </p>
        {a.local && (
          <p className="flex items-center gap-1">
            <MapPin size={11} /> {a.local}
          </p>
        )}
        {a.link_video && (
          <a
            href={a.link_video}
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline inline-flex items-center gap-1"
          >
            <Video size={11} /> Entrar no vídeo
          </a>
        )}
        {a.edital_url && (
          <a
            href={a.edital_url}
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline inline-flex items-center gap-1"
          >
            <FileText size={11} /> Ler edital
          </a>
        )}
      </div>

      {/* Check-in */}
      {aberta && !presente && (
        <button
          onClick={checkIn}
          disabled={enviando}
          className="w-full h-10 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2 mb-3"
        >
          <CheckCircle2 size={14} /> Marcar presença
        </button>
      )}
      {presente && (
        <p className="text-xs text-emerald-600 mb-3 flex items-center gap-1">
          <CheckCircle2 size={12} /> Presença registrada
        </p>
      )}

      {/* Pautas e votação */}
      {presente && aberta && a.pautas_assembleia.length > 0 && (
        <div className="space-y-3 border-t border-border pt-3">
          <p className="text-xs font-semibold text-foreground">Pautas em votação</p>
          {a.pautas_assembleia
            .sort((x, y) => x.ordem - y.ordem)
            .map((p) => {
              const votoExistente = meusVotos.find((v) => v.pauta_id === p.id)
              return (
                <div key={p.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium text-foreground">{p.titulo}</p>
                  {p.descricao && (
                    <p className="text-xs text-muted-foreground mb-2">{p.descricao}</p>
                  )}
                  {votoExistente ? (
                    <p className="text-xs text-emerald-600 flex items-center gap-1 mt-2">
                      <CheckCircle2 size={12} />{' '}
                      {votoExistente.abstencao
                        ? 'Você se absteve'
                        : 'Voto registrado'}
                    </p>
                  ) : p.encerrada ? (
                    <p className="text-xs text-muted-foreground">Pauta encerrada</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {p.opcoes_pauta
                        .sort((x, y) => x.ordem - y.ordem)
                        .map((o) => (
                          <button
                            key={o.id}
                            onClick={() => emVotar(p.id, o.id, false)}
                            className="text-sm h-10 rounded-lg border border-border bg-background hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition font-medium text-foreground"
                          >
                            {o.texto}
                          </button>
                        ))}
                      {p.permite_abstencao && (
                        <button
                          onClick={() => emVotar(p.id, null, true)}
                          className="col-span-2 text-xs h-9 rounded-lg border border-border text-muted-foreground hover:bg-muted"
                        >
                          Abster-me
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
        </div>
      )}

      {a.ata_url && (
        <a
          href={a.ata_url}
          target="_blank"
          rel="noreferrer"
          className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-xs font-semibold flex items-center justify-center gap-1 mt-2"
        >
          <FileText size={12} /> Baixar ata
        </a>
      )}

      {erro && <p className="text-xs text-red-600 mt-2">{erro}</p>}
    </div>
  )
}
