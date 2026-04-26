'use client'

import { useState } from 'react'
import { Plus, X, PawPrint, Trash2 } from 'lucide-react'
import { criarPet, removerPet, type PetInput } from '@/lib/actions/pets'

interface Pet {
  id: string
  nome: string
  especie: string
  raca: string | null
  porte: string | null
  cor: string | null
  data_nascimento: string | null
  peso_kg: number | null
  vacina_antirrabica_em: string | null
  microchip: string | null
}

const ESPECIE_LABEL: Record<string, string> = {
  cao: 'Cão',
  gato: 'Gato',
  ave: 'Ave',
  roedor: 'Roedor',
  reptil: 'Réptil',
  peixe: 'Peixe',
  outro: 'Outro',
}

const ESPECIE_EMOJI: Record<string, string> = {
  cao: '🐕',
  gato: '🐈',
  ave: '🦜',
  roedor: '🐹',
  reptil: '🦎',
  peixe: '🐟',
  outro: '🐾',
}

export function PetsClient({ pets }: { pets: Pet[] }) {
  const [showForm, setShowForm] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowForm(true)}
        className="w-full h-11 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 flex items-center justify-center gap-2 mb-4"
      >
        <Plus size={16} /> Cadastrar pet
      </button>

      {pets.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <PawPrint className="mx-auto text-muted-foreground mb-2" size={32} />
          <p className="text-sm text-muted-foreground">Nenhum pet cadastrado ainda</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pets.map((p) => (
            <div key={p.id} className="bg-card rounded-xl border border-border shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{ESPECIE_EMOJI[p.especie]}</span>
                  <div>
                    <p className="text-base font-semibold text-foreground">{p.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {ESPECIE_LABEL[p.especie]}
                      {p.raca ? ` · ${p.raca}` : ''}
                      {p.porte ? ` · porte ${p.porte}` : ''}
                    </p>
                    {p.peso_kg && (
                      <p className="text-xs text-muted-foreground">{p.peso_kg} kg</p>
                    )}
                    {p.vacina_antirrabica_em && (
                      <p className="text-[10px] text-emerald-600 mt-1">
                        Antirrábica: {new Date(p.vacina_antirrabica_em).toLocaleDateString('pt-BR')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (!confirm(`Remover ${p.nome}?`)) return
                    await removerPet(p.id)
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

      {showForm && <FormPet onClose={() => setShowForm(false)} />}
    </>
  )
}

function FormPet({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data: PetInput = {
        nome: String(fd.get('nome')),
        especie: fd.get('especie') as PetInput['especie'],
        raca: (fd.get('raca') as string) || undefined,
        porte: ((fd.get('porte') as string) || undefined) as PetInput['porte'],
        cor: (fd.get('cor') as string) || undefined,
        data_nascimento: (fd.get('data_nascimento') as string) || undefined,
        peso_kg: fd.get('peso_kg') ? Number(fd.get('peso_kg')) : undefined,
        vacina_antirrabica_em: (fd.get('vacina_antirrabica_em') as string) || undefined,
        microchip: (fd.get('microchip') as string) || undefined,
        observacoes: (fd.get('observacoes') as string) || undefined,
      }
      await criarPet(data)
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
          <h2 className="text-lg font-semibold text-foreground">Cadastrar pet</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3">
          <Field label="Nome" name="nome" required />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Espécie</label>
              <select
                name="especie"
                required
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
              >
                {Object.entries(ESPECIE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Porte</label>
              <select
                name="porte"
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="">—</option>
                <option value="mini">Mini</option>
                <option value="pequeno">Pequeno</option>
                <option value="medio">Médio</option>
                <option value="grande">Grande</option>
                <option value="gigante">Gigante</option>
              </select>
            </div>
          </div>
          <Field label="Raça" name="raca" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cor" name="cor" />
            <Field label="Peso (kg)" name="peso_kg" type="number" step="0.1" />
          </div>
          <Field label="Nascimento" name="data_nascimento" type="date" />
          <Field label="Antirrábica em" name="vacina_antirrabica_em" type="date" />
          <Field label="Microchip" name="microchip" />
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Observações</label>
            <textarea
              name="observacoes"
              rows={2}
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
