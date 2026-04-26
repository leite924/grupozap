'use client'

import { useState } from 'react'
import { Plus, X, Wrench, CheckCircle2, AlertTriangle, Clock } from 'lucide-react'
import {
  criarManutencao,
  registrarExecucao,
  arquivarManutencao,
  type ManutencaoInput,
} from '@/lib/actions/manutencoes'

interface RegistroExec {
  id: string
  executado_em: string
  status: string
  custo_real: number | null
}

interface Manutencao {
  id: string
  titulo: string
  descricao: string | null
  area: string | null
  frequencia: string
  proxima_em: string
  ultima_em: string | null
  custo_estimado: number | null
  registros_manutencao: RegistroExec[]
}

const FREQ_LABEL: Record<string, string> = {
  diaria: 'Diária',
  semanal: 'Semanal',
  quinzenal: 'Quinzenal',
  mensal: 'Mensal',
  bimestral: 'Bimestral',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
}

function diasAte(dataStr: string) {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const data = new Date(dataStr + 'T00:00:00')
  return Math.round((data.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
}

export function ManutencoesClient({ manutencoes }: { manutencoes: Manutencao[] }) {
  const [showForm, setShowForm] = useState(false)
  const [execMod, setExecMod] = useState<Manutencao | null>(null)

  const atrasadas = manutencoes.filter((m) => diasAte(m.proxima_em) < 0)
  const proximas = manutencoes.filter((m) => {
    const d = diasAte(m.proxima_em)
    return d >= 0 && d <= 14
  })
  const futuras = manutencoes.filter((m) => diasAte(m.proxima_em) > 14)

  return (
    <>
      <div className="mb-4">
        <button
          onClick={() => setShowForm(true)}
          className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus size={16} /> Nova manutenção
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card label="Atrasadas" valor={atrasadas.length} cls="text-red-600 bg-red-50 border-red-200" />
        <Card
          label="Próximas (14d)"
          valor={proximas.length}
          cls="text-amber-700 bg-amber-50 border-amber-200"
        />
        <Card
          label="No prazo"
          valor={futuras.length}
          cls="text-emerald-700 bg-emerald-50 border-emerald-200"
        />
      </div>

      {atrasadas.length > 0 && (
        <Section
          title="🔴 Atrasadas — atenção urgente"
          itens={atrasadas}
          onExec={setExecMod}
          onArquivar={async (id) => {
            if (!confirm('Arquivar esta manutenção?')) return
            await arquivarManutencao(id)
          }}
        />
      )}
      {proximas.length > 0 && (
        <Section
          title="🟡 Próximas (14 dias)"
          itens={proximas}
          onExec={setExecMod}
          onArquivar={async (id) => {
            if (!confirm('Arquivar esta manutenção?')) return
            await arquivarManutencao(id)
          }}
        />
      )}
      {futuras.length > 0 && (
        <Section
          title="🟢 No prazo"
          itens={futuras}
          onExec={setExecMod}
          onArquivar={async (id) => {
            if (!confirm('Arquivar esta manutenção?')) return
            await arquivarManutencao(id)
          }}
        />
      )}

      {manutencoes.length === 0 && (
        <p className="text-center py-12 text-sm text-muted-foreground bg-card rounded-xl border border-border">
          Nenhuma manutenção cadastrada — comece pelos itens obrigatórios: elevador, AVCB, gerador,
          SPDA, NR-10, reservatórios.
        </p>
      )}

      {showForm && <FormManutencao onClose={() => setShowForm(false)} />}
      {execMod && <FormExecucao manutencao={execMod} onClose={() => setExecMod(null)} />}
    </>
  )
}

function Card({ label, valor, cls }: { label: string; valor: number; cls: string }) {
  return (
    <div className={`rounded-xl border p-4 ${cls}`}>
      <p className="text-xs uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{valor}</p>
    </div>
  )
}

function Section({
  title,
  itens,
  onExec,
  onArquivar,
}: {
  title: string
  itens: Manutencao[]
  onExec: (m: Manutencao) => void
  onArquivar: (id: string) => void
}) {
  return (
    <div className="mb-6">
      <h2 className="text-base font-semibold text-foreground mb-3">{title}</h2>
      <div className="space-y-2">
        {itens.map((m) => {
          const dias = diasAte(m.proxima_em)
          return (
            <div
              key={m.id}
              className="bg-card rounded-xl border border-border shadow-sm p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                  <Wrench size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground truncate">{m.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.area && `${m.area} · `}
                    {FREQ_LABEL[m.frequencia]} · próxima:{' '}
                    {new Date(m.proxima_em).toLocaleDateString('pt-BR')}{' '}
                    <span className={dias < 0 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}>
                      {dias < 0
                        ? `(atrasada ${Math.abs(dias)}d)`
                        : dias === 0
                          ? '(hoje!)'
                          : `(em ${dias}d)`}
                    </span>
                  </p>
                  {m.custo_estimado && (
                    <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                      Estimado: R$ {Number(m.custo_estimado).toFixed(2)} ·{' '}
                      {m.registros_manutencao?.length ?? 0} execução(ões) registrada(s)
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onExec(m)}
                  className="text-xs h-9 px-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1.5"
                >
                  <CheckCircle2 size={12} /> Registrar execução
                </button>
                <button
                  onClick={() => onArquivar(m.id)}
                  className="text-xs h-9 px-3 rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted"
                >
                  Arquivar
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function FormManutencao({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: ManutencaoInput = {
        titulo: String(fd.get('titulo')),
        descricao: (fd.get('descricao') as string) || undefined,
        area: (fd.get('area') as string) || undefined,
        frequencia: fd.get('frequencia') as ManutencaoInput['frequencia'],
        proxima_em: String(fd.get('proxima_em')),
        custo_estimado: fd.get('custo_estimado') ? Number(fd.get('custo_estimado')) : undefined,
      }
      await criarManutencao(data)
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal title="Nova manutenção preventiva" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Título" name="titulo" required placeholder="Ex.: Inspeção mensal do elevador" />
        <Field label="Área / sistema" name="area" placeholder="Elevador, AVCB, Gerador, SPDA..." />
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Descrição</label>
          <textarea
            name="descricao"
            rows={2}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Frequência</label>
            <select
              name="frequencia"
              defaultValue="mensal"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
            >
              {Object.entries(FREQ_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <Field label="Próxima execução" name="proxima_em" type="date" required />
        </div>
        <Field
          label="Custo estimado (R$)"
          name="custo_estimado"
          type="number"
          step="0.01"
          placeholder="0,00"
        />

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
            className="flex-1 h-11 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-50"
          >
            {enviando ? 'Salvando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function FormExecucao({ manutencao, onClose }: { manutencao: Manutencao; onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      await registrarExecucao({
        manutencao_id: manutencao.id,
        custo_real: fd.get('custo_real') ? Number(fd.get('custo_real')) : undefined,
        observacoes: (fd.get('observacoes') as string) || undefined,
        laudo_url: (fd.get('laudo_url') as string) || undefined,
      })
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal title={`Registrar execução: ${manutencao.titulo}`} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Ao registrar, a próxima data será automaticamente calculada conforme a frequência (
          {FREQ_LABEL[manutencao.frequencia]}).
        </p>
        <Field label="Custo real (R$)" name="custo_real" type="number" step="0.01" />
        <Field label="URL do laudo (opcional)" name="laudo_url" type="url" />
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Observações</label>
          <textarea
            name="observacoes"
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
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
            className="flex-1 h-11 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
          >
            {enviando ? 'Salvando...' : 'Confirmar execução'}
          </button>
        </div>
      </form>
    </Modal>
  )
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
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-auto">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg my-8">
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

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      <input
        {...props}
        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  )
}
