'use client'

import { useState } from 'react'
import { Plus, X, Car, Trash2 } from 'lucide-react'
import { criarVeiculo, removerVeiculo, type VeiculoInput } from '@/lib/actions/veiculos'

interface Veiculo {
  id: string
  tipo: string
  marca: string | null
  modelo: string | null
  cor: string | null
  placa: string | null
  ano: number | null
  vaga: string | null
  tag_acesso: string | null
}

const TIPO_EMOJI: Record<string, string> = {
  carro: '🚗',
  moto: '🏍️',
  bicicleta: '🚲',
  caminhao: '🚚',
  patinete: '🛴',
  outro: '🚙',
}

export function VeiculosClient({ veiculos }: { veiculos: Veiculo[] }) {
  const [showForm, setShowForm] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowForm(true)}
        className="w-full h-11 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 flex items-center justify-center gap-2 mb-4"
      >
        <Plus size={16} /> Cadastrar veículo
      </button>

      {veiculos.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Car className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhum veículo cadastrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {veiculos.map((v) => (
            <div key={v.id} className="bg-card rounded-xl border border-border shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{TIPO_EMOJI[v.tipo]}</span>
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {v.marca} {v.modelo}{v.ano ? ` ${v.ano}` : ''}
                    </p>
                    {v.placa && (
                      <p className="text-sm font-mono font-semibold text-foreground bg-muted px-2 py-0.5 rounded mt-0.5 inline-block">
                        {v.placa}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {v.cor && `${v.cor}`}
                      {v.vaga && ` · Vaga ${v.vaga}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (!confirm('Remover veículo?')) return
                    await removerVeiculo(v.id)
                  }}
                  className="text-muted-foreground hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <FormVeiculo onClose={() => setShowForm(false)} />}
    </>
  )
}

function FormVeiculo({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: VeiculoInput = {
        tipo: fd.get('tipo') as VeiculoInput['tipo'],
        marca: (fd.get('marca') as string) || undefined,
        modelo: (fd.get('modelo') as string) || undefined,
        cor: (fd.get('cor') as string) || undefined,
        placa: (fd.get('placa') as string) || undefined,
        ano: fd.get('ano') ? Number(fd.get('ano')) : undefined,
        vaga: (fd.get('vaga') as string) || undefined,
      }
      await criarVeiculo(data)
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
          <h2 className="text-lg font-semibold text-foreground">Cadastrar veículo</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Tipo</label>
            <select
              name="tipo"
              defaultValue="carro"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
              <option value="bicicleta">Bicicleta</option>
              <option value="caminhao">Caminhão</option>
              <option value="patinete">Patinete</option>
              <option value="outro">Outro</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Marca" name="marca" placeholder="Honda" />
            <Field label="Modelo" name="modelo" placeholder="Civic" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ano" name="ano" type="number" />
            <Field label="Cor" name="cor" />
          </div>
          <Field label="Placa" name="placa" placeholder="ABC1D23" />
          <Field label="Vaga" name="vaga" placeholder="A12" />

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
              {enviando ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      <input
        {...props}
        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
    </div>
  )
}
