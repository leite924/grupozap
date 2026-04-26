'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'

export interface FuncionarioInput {
  nome: string
  cpf: string
  pis_pasep?: string
  rg?: string
  data_nascimento?: string
  cargo:
    | 'porteiro'
    | 'zelador'
    | 'faxineiro'
    | 'jardineiro'
    | 'manutencao'
    | 'sindico_profissional'
    | 'administrativo'
    | 'seguranca'
    | 'outros'
  cargo_descricao?: string
  matricula?: string
  ctps?: string
  data_admissao: string
  salario_base?: number
  regime?:
    | '12x36'
    | '6x1'
    | '5x2'
    | '8h_dia'
    | '6h_dia'
    | '44h_semana'
    | 'escala_livre'
  carga_horaria_sem?: number
  jornada_inicio?: string
  jornada_fim?: string
  intervalo_minutos?: number
  telefone?: string
  email?: string
  endereco?: string
  contato_emergencia?: string
  foto_cadastro_url?: string
  observacoes?: string
}

async function requireSindico() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  const role = user.user_metadata?.role
  if (role !== 'sindico' && role !== 'admin' && role !== 'superadmin') {
    throw new Error('Apenas síndico/admin pode gerenciar funcionários')
  }
  const condominioId = user.user_metadata?.condominio_id as string | undefined
  return { supabase, user, condominioId }
}

export async function createFuncionario(data: FuncionarioInput) {
  const { supabase, condominioId } = await requireSindico()
  if (!condominioId) throw new Error('Condomínio não identificado no perfil')

  const { data: funcionario, error } = await supabase
    .from('funcionarios')
    .insert({
      condominio_id: condominioId,
      ...data,
      cpf: data.cpf.replace(/\D/g, ''),
      pis_pasep: data.pis_pasep?.replace(/\D/g, '') ?? null,
    })
    .select()
    .single()

  if (error) throw error
  revalidatePath('/sindico/funcionarios')
  return funcionario
}

export async function updateFuncionario(id: string, data: Partial<FuncionarioInput>) {
  const { supabase } = await requireSindico()

  const updateData = { ...data } as Record<string, unknown>
  if (data.cpf) updateData.cpf = data.cpf.replace(/\D/g, '')
  if (data.pis_pasep) updateData.pis_pasep = data.pis_pasep.replace(/\D/g, '')

  const { error } = await supabase.from('funcionarios').update(updateData).eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/funcionarios')
}

export async function desativarFuncionario(id: string, dataDemissao?: string) {
  const { supabase } = await requireSindico()
  const { error } = await supabase
    .from('funcionarios')
    .update({
      ativo: false,
      data_demissao: dataDemissao ?? new Date().toISOString().slice(0, 10),
    })
    .eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/funcionarios')
}

export async function reativarFuncionario(id: string) {
  const { supabase } = await requireSindico()
  const { error } = await supabase
    .from('funcionarios')
    .update({ ativo: true, data_demissao: null })
    .eq('id', id)
  if (error) throw error
  revalidatePath('/sindico/funcionarios')
}

export async function vincularLogin(funcionarioId: string, perfilId: string) {
  const { supabase } = await requireSindico()
  const { error } = await supabase
    .from('funcionarios')
    .update({ perfil_id: perfilId })
    .eq('id', funcionarioId)
  if (error) throw error
  revalidatePath('/sindico/funcionarios')
}

export async function salvarConfiguracaoPonto(input: {
  latitude: number
  longitude: number
  raio_metros: number
  exigir_foto: boolean
  exigir_localizacao: boolean
  fuso_horario?: string
  cnpj_empregador?: string
  razao_social?: string
}) {
  const { supabase, condominioId } = await requireSindico()
  if (!condominioId) throw new Error('Condomínio não identificado')

  const { error } = await supabase.from('ponto_configuracoes').upsert({
    condominio_id: condominioId,
    fuso_horario: input.fuso_horario ?? 'America/Sao_Paulo',
    ...input,
  })
  if (error) throw error
  revalidatePath('/sindico/funcionarios')
  revalidatePath('/sindico/configuracoes')
}
