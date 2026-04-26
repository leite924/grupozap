'use client'

import { useState } from 'react'
import { Plus, X, MapPin, Settings2, UserCog, UserMinus, UserCheck } from 'lucide-react'
import {
  createFuncionario,
  desativarFuncionario,
  reativarFuncionario,
  salvarConfiguracaoPonto,
  type FuncionarioInput,
} from '@/lib/actions/funcionarios'

interface Funcionario {
  id: string
  nome: string
  cpf: string
  cargo: string
  matricula: string | null
  telefone: string | null
  data_admissao: string
  data_demissao: string | null
  ativo: boolean
  perfil_id: string | null
  regime: string
  jornada_inicio: string | null
  jornada_fim: string | null
}

interface PontoConfig {
  latitude: number | null
  longitude: number | null
  raio_metros: number | null
  exigir_foto: boolean | null
  exigir_localizacao: boolean | null
  fuso_horario: string | null
  cnpj_empregador: string | null
  razao_social: string | null
}

interface Props {
  funcionarios: Funcionario[]
  config: PontoConfig | null
  marcacoesPorFuncionario: Record<string, string[]>
  cargoLabel: Record<string, string>
}

const TIPO_LABEL: Record<string, string> = {
  entrada: 'Entrada',
  saida_intervalo: 'Almoço/saída',
  volta_intervalo: 'Almoço/volta',
  saida: 'Saída',
}

export function FuncionariosClient({ funcionarios, config, marcacoesPorFuncionario, cargoLabel }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [showConfig, setShowConfig] = useState(false)

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setShowForm(true)}
          className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition flex items-center gap-2"
        >
          <Plus size={16} /> Novo funcionário
        </button>
        <button
          onClick={() => setShowConfig(true)}
          className="h-10 px-4 rounded-lg bg-card border border-border text-foreground text-sm font-semibold hover:bg-muted transition flex items-center gap-2"
        >
          <Settings2 size={16} /> Configurar ponto
        </button>
      </div>

      {!config && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-200">
          ⚠️ Configure a localização do condomínio para liberar o registro de ponto dos funcionários.
        </div>
      )}

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nome</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cargo</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Jornada</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ponto hoje</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {funcionarios.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                    Nenhum funcionário cadastrado
                  </td>
                </tr>
              )}
              {funcionarios.map((f) => {
                const tipos = marcacoesPorFuncionario[f.id] ?? []
                return (
                  <tr key={f.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-foreground">{f.nome}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        CPF {f.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                        {f.matricula ? ` · Mat ${f.matricula}` : ''}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-foreground">{cargoLabel[f.cargo] ?? f.cargo}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {f.jornada_inicio && f.jornada_fim
                        ? `${f.jornada_inicio.slice(0, 5)}–${f.jornada_fim.slice(0, 5)}`
                        : '—'}
                      <p className="text-xs">{f.regime.replace('_', ' ')}</p>
                    </td>
                    <td className="px-6 py-4">
                      {tipos.length === 0 ? (
                        <span className="text-xs text-muted-foreground">Sem marcações</span>
                      ) : (
                        <div className="flex gap-1 flex-wrap">
                          {(['entrada', 'saida_intervalo', 'volta_intervalo', 'saida'] as const).map((t) => (
                            <span
                              key={t}
                              className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                tipos.includes(t)
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'
                                  : 'bg-muted text-muted-foreground'
                              }`}
                            >
                              {TIPO_LABEL[t]}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          f.ativo
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        }`}
                      >
                        {f.ativo ? 'Ativo' : 'Desligado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {f.ativo ? (
                        <button
                          onClick={async () => {
                            if (!confirm(`Desligar ${f.nome}?`)) return
                            await desativarFuncionario(f.id)
                          }}
                          className="text-sm text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          <UserMinus size={14} /> Desligar
                        </button>
                      ) : (
                        <button
                          onClick={async () => {
                            await reativarFuncionario(f.id)
                          }}
                          className="text-sm text-emerald-600 hover:underline inline-flex items-center gap-1"
                        >
                          <UserCheck size={14} /> Reativar
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && <FormFuncionario onClose={() => setShowForm(false)} />}
      {showConfig && <FormConfiguracao config={config} onClose={() => setShowConfig(false)} />}
    </>
  )
}

function FormFuncionario({ onClose }: { onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    const data: FuncionarioInput = {
      nome: String(fd.get('nome')),
      cpf: String(fd.get('cpf')),
      pis_pasep: (fd.get('pis_pasep') as string) || undefined,
      rg: (fd.get('rg') as string) || undefined,
      data_nascimento: (fd.get('data_nascimento') as string) || undefined,
      cargo: fd.get('cargo') as FuncionarioInput['cargo'],
      cargo_descricao: (fd.get('cargo_descricao') as string) || undefined,
      matricula: (fd.get('matricula') as string) || undefined,
      ctps: (fd.get('ctps') as string) || undefined,
      data_admissao: String(fd.get('data_admissao')),
      salario_base: fd.get('salario_base') ? Number(fd.get('salario_base')) : undefined,
      regime: (fd.get('regime') as FuncionarioInput['regime']) || '44h_semana',
      carga_horaria_sem: fd.get('carga_horaria_sem') ? Number(fd.get('carga_horaria_sem')) : undefined,
      jornada_inicio: (fd.get('jornada_inicio') as string) || undefined,
      jornada_fim: (fd.get('jornada_fim') as string) || undefined,
      intervalo_minutos: fd.get('intervalo_minutos') ? Number(fd.get('intervalo_minutos')) : undefined,
      telefone: (fd.get('telefone') as string) || undefined,
      email: (fd.get('email') as string) || undefined,
      contato_emergencia: (fd.get('contato_emergencia') as string) || undefined,
      observacoes: (fd.get('observacoes') as string) || undefined,
    }
    try {
      await createFuncionario(data)
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao cadastrar')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal title="Novo funcionário" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Nome completo" name="nome" required />
        <div className="grid grid-cols-2 gap-3">
          <Field label="CPF" name="cpf" placeholder="000.000.000-00" required />
          <Field label="PIS/PASEP/NIT" name="pis_pasep" placeholder="000.00000.00-0" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="RG" name="rg" />
          <Field label="Data de nascimento" name="data_nascimento" type="date" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Cargo" name="cargo" required>
            <option value="porteiro">Porteiro</option>
            <option value="zelador">Zelador</option>
            <option value="faxineiro">Faxineiro(a)</option>
            <option value="jardineiro">Jardineiro</option>
            <option value="manutencao">Manutenção</option>
            <option value="sindico_profissional">Síndico profissional</option>
            <option value="administrativo">Administrativo</option>
            <option value="seguranca">Segurança</option>
            <option value="outros">Outros</option>
          </Select>
          <Field label="Matrícula interna" name="matricula" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="CTPS" name="ctps" />
          <Field label="Data de admissão" name="data_admissao" type="date" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Salário base" name="salario_base" type="number" step="0.01" />
          <Select label="Regime" name="regime">
            <option value="44h_semana">44h/semana</option>
            <option value="12x36">12x36</option>
            <option value="6x1">6x1</option>
            <option value="5x2">5x2</option>
            <option value="8h_dia">8h/dia</option>
            <option value="6h_dia">6h/dia</option>
            <option value="escala_livre">Escala livre</option>
          </Select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Início jornada" name="jornada_inicio" type="time" />
          <Field label="Fim jornada" name="jornada_fim" type="time" />
          <Field label="Intervalo (min)" name="intervalo_minutos" type="number" defaultValue="60" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Telefone" name="telefone" />
          <Field label="E-mail" name="email" type="email" />
        </div>
        <Field label="Contato de emergência" name="contato_emergencia" />
        <Field label="Observações" name="observacoes" />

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
            {enviando ? 'Salvando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function FormConfiguracao({ config, onClose }: { config: PontoConfig | null; onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [latitude, setLatitude] = useState(config?.latitude?.toString() ?? '')
  const [longitude, setLongitude] = useState(config?.longitude?.toString() ?? '')

  async function pegarLocalizacaoAtual() {
    if (!('geolocation' in navigator)) {
      setErro('Geolocalização não suportada')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toString())
        setLongitude(pos.coords.longitude.toString())
      },
      (e) => setErro(`Erro: ${e.message}`),
      { enableHighAccuracy: true }
    )
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const fd = new FormData(e.currentTarget)
    try {
      await salvarConfiguracaoPonto({
        latitude: Number(latitude),
        longitude: Number(longitude),
        raio_metros: Number(fd.get('raio_metros') ?? 150),
        exigir_foto: fd.get('exigir_foto') === 'on',
        exigir_localizacao: fd.get('exigir_localizacao') === 'on',
        fuso_horario: String(fd.get('fuso_horario') ?? 'America/Sao_Paulo'),
        cnpj_empregador: (fd.get('cnpj_empregador') as string) || undefined,
        razao_social: (fd.get('razao_social') as string) || undefined,
      })
      onClose()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao salvar')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal title="Configuração do Ponto Eletrônico" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <p className="text-xs text-muted-foreground">
          A localização do condomínio é usada como referência para o geofence: o ponto só é
          aceito se o funcionário estiver dentro do raio configurado.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Latitude</label>
            <input
              required
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-23.5613"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Longitude</label>
            <input
              required
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-46.6565"
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm font-mono"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={pegarLocalizacaoAtual}
          className="w-full h-10 rounded-lg border border-border bg-background text-foreground text-sm font-medium hover:bg-muted flex items-center justify-center gap-2"
        >
          <MapPin size={14} /> Usar minha posição atual
        </button>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Raio (metros)" name="raio_metros" type="number" defaultValue={String(config?.raio_metros ?? 150)} />
          <Field label="Fuso horário" name="fuso_horario" defaultValue={config?.fuso_horario ?? 'America/Sao_Paulo'} />
        </div>

        <Field label="CNPJ do empregador (condomínio)" name="cnpj_empregador" defaultValue={config?.cnpj_empregador ?? ''} />
        <Field label="Razão social" name="razao_social" defaultValue={config?.razao_social ?? ''} />

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="exigir_foto" defaultChecked={config?.exigir_foto ?? true} />
            Exigir foto biométrica
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="exigir_localizacao" defaultChecked={config?.exigir_localizacao ?? true} />
            Exigir geolocalização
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
            {enviando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-auto">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl my-8">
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
        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  )
}

function Select({
  label,
  children,
  ...props
}: { label: string; children: React.ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      <select
        {...props}
        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {children}
      </select>
    </div>
  )
}
