import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { FuncionariosClient } from '@/components/sindico/funcionarios-client'

export const metadata = { title: 'Funcionários — Síndico' }

const CARGO_LABEL: Record<string, string> = {
  porteiro: 'Porteiro',
  zelador: 'Zelador',
  faxineiro: 'Faxineiro(a)',
  jardineiro: 'Jardineiro',
  manutencao: 'Manutenção',
  sindico_profissional: 'Síndico profissional',
  administrativo: 'Administrativo',
  seguranca: 'Segurança',
  outros: 'Outros',
}

export default async function FuncionariosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('perfis')
    .select('condominio_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const { data: funcionarios } = await supabase
    .from('funcionarios')
    .select('id, nome, cpf, cargo, matricula, telefone, data_admissao, data_demissao, ativo, perfil_id, regime, jornada_inicio, jornada_fim')
    .eq('condominio_id', perfil.condominio_id)
    .order('ativo', { ascending: false })
    .order('nome')

  const { data: config } = await supabase
    .from('ponto_configuracoes')
    .select('*')
    .eq('condominio_id', perfil.condominio_id)
    .single()

  // Conta marcações de hoje por funcionário
  const inicioHoje = new Date()
  inicioHoje.setHours(0, 0, 0, 0)

  const { data: marcacoesHoje } = await supabase
    .from('registros_ponto')
    .select('funcionario_id, tipo')
    .eq('condominio_id', perfil.condominio_id)
    .gte('marcado_em', inicioHoje.toISOString())

  const marcacoesPorFuncionario = new Map<string, Set<string>>()
  for (const m of marcacoesHoje ?? []) {
    if (!marcacoesPorFuncionario.has(m.funcionario_id)) {
      marcacoesPorFuncionario.set(m.funcionario_id, new Set())
    }
    marcacoesPorFuncionario.get(m.funcionario_id)!.add(m.tipo)
  }

  const ativos = funcionarios?.filter((f) => f.ativo).length ?? 0

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title="Funcionários"
        description={`${ativos} ativo(s) · Ponto eletrônico conforme Portaria MTP 671/2021`}
      />

      <FuncionariosClient
        funcionarios={funcionarios ?? []}
        config={config}
        marcacoesPorFuncionario={Object.fromEntries(
          Array.from(marcacoesPorFuncionario.entries()).map(([k, v]) => [k, Array.from(v)])
        )}
        cargoLabel={CARGO_LABEL}
      />
    </div>
  )
}
