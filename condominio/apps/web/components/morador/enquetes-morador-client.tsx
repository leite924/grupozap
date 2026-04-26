'use client'

import { useState } from 'react'
import { Vote, CheckCircle2, BarChart3 } from 'lucide-react'
import { votarEnquete } from '@/lib/actions/enquetes'

interface OpcaoEnquete {
  id: string
  ordem: number
  texto: string
}
interface Enquete {
  id: string
  titulo: string
  pergunta: string
  descricao: string | null
  status: 'aberta' | 'encerrada'
  multipla_escolha: boolean
  anonima: boolean
  publica_resultado: boolean
  encerra_em: string | null
  opcoes_enquete: OpcaoEnquete[]
}

export function EnquetesMoradorClient({
  enquetes,
  meusVotos,
  votosTodos,
}: {
  enquetes: Enquete[]
  meusVotos: Array<{ enquete_id: string; opcao_id: string }>
  votosTodos: Array<{ enquete_id: string; opcao_id: string }>
}) {
  return (
    <div className="space-y-3">
      {enquetes.length === 0 && (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Vote className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhuma enquete disponível</p>
        </div>
      )}
      {enquetes.map((e) => (
        <EnqueteCard
          key={e.id}
          enquete={e}
          jaVotou={meusVotos.filter((v) => v.enquete_id === e.id).map((v) => v.opcao_id)}
          votosTodos={votosTodos.filter((v) => v.enquete_id === e.id)}
        />
      ))}
    </div>
  )
}

function EnqueteCard({
  enquete: e,
  jaVotou,
  votosTodos,
}: {
  enquete: Enquete
  jaVotou: string[]
  votosTodos: Array<{ enquete_id: string; opcao_id: string }>
}) {
  const [escolhidas, setEscolhidas] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const ja = jaVotou.length > 0
  const encerrada = e.status === 'encerrada'
  const exibirResultado = encerrada || e.publica_resultado || ja
  const totalVotos = votosTodos.length
  const podeVotar = !ja && !encerrada

  function toggle(opcaoId: string) {
    if (e.multipla_escolha) {
      setEscolhidas(
        escolhidas.includes(opcaoId)
          ? escolhidas.filter((x) => x !== opcaoId)
          : [...escolhidas, opcaoId]
      )
    } else {
      setEscolhidas([opcaoId])
    }
  }

  async function enviar() {
    if (escolhidas.length === 0) return
    setEnviando(true)
    setErro(null)
    try {
      await votarEnquete({ enquete_id: e.id, opcao_ids: escolhidas })
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">{e.titulo}</p>
          <p className="text-sm text-muted-foreground mt-1">{e.pergunta}</p>
        </div>
        {encerrada ? (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
            Encerrada
          </span>
        ) : ja ? (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 size={10} /> Você votou
          </span>
        ) : (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold animate-pulse">
            Aberta
          </span>
        )}
      </div>

      {e.descricao && (
        <p className="text-xs text-muted-foreground mb-3">{e.descricao}</p>
      )}

      <div className="space-y-1.5">
        {e.opcoes_enquete
          ?.sort((a, b) => a.ordem - b.ordem)
          .map((o) => {
            const count = votosTodos.filter((v) => v.opcao_id === o.id).length
            const pct = totalVotos > 0 ? (count / totalVotos) * 100 : 0
            const escolhida = escolhidas.includes(o.id)
            const votada = jaVotou.includes(o.id)

            return (
              <button
                key={o.id}
                onClick={() => podeVotar && toggle(o.id)}
                disabled={!podeVotar}
                className={`w-full text-left text-xs px-3 py-2.5 rounded-lg border relative overflow-hidden transition ${
                  podeVotar
                    ? escolhida
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 ring-2 ring-purple-200'
                      : 'border-border bg-background hover:border-purple-300'
                    : 'border-border bg-muted/30 cursor-default'
                }`}
              >
                {exibirResultado && (
                  <div
                    className="absolute inset-y-0 left-0 bg-purple-500/10"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {votada && <CheckCircle2 size={12} className="text-emerald-600" />}
                    <span className="font-medium text-foreground">{o.texto}</span>
                  </div>
                  {exibirResultado && (
                    <span className="font-mono text-muted-foreground">
                      {count} ({pct.toFixed(0)}%)
                    </span>
                  )}
                </div>
              </button>
            )
          })}
      </div>

      {podeVotar && (
        <button
          onClick={enviar}
          disabled={enviando || escolhidas.length === 0}
          className="w-full h-10 mt-3 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 disabled:opacity-50"
        >
          {enviando ? 'Enviando...' : 'Confirmar voto'}
        </button>
      )}
      {exibirResultado && (
        <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
          <BarChart3 size={10} /> {totalVotos} voto(s)
        </p>
      )}
      {erro && <p className="text-xs text-red-600 mt-2">{erro}</p>}
    </div>
  )
}
