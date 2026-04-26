'use server'

import { createClient } from '@condoos/supabase/server'
import { revalidatePath } from 'next/cache'
import { createHash, randomUUID } from 'node:crypto'
import { headers } from 'next/headers'

type TipoMarcacao = 'entrada' | 'saida_intervalo' | 'volta_intervalo' | 'saida'

export interface RegistrarPontoInput {
  tipo: TipoMarcacao
  latitude: number
  longitude: number
  precisao_metros?: number
  fotoBase64: string // data URL ou base64 puro (image/jpeg)
}

interface PontoConfig {
  latitude: number
  longitude: number
  raio_metros: number
  exigir_foto: boolean
  exigir_localizacao: boolean
  fuso_horario: string
  cnpj_empregador: string | null
}

// Distância em metros (Haversine)
function distanciaMetros(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const R = 6371000
  const toRad = (n: number) => (n * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const lat1 = toRad(aLat)
  const lat2 = toRad(bLat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.sqrt(h))
}

function decodeBase64Image(input: string): { buffer: Buffer; mime: string; ext: string } {
  const match = input.match(/^data:(image\/(jpeg|png|webp));base64,(.+)$/)
  const mime = match?.[1] ?? 'image/jpeg'
  const subtype = (mime.split('/')[1] ?? 'jpeg').replace('jpeg', 'jpg')
  const raw = match?.[3] ?? input
  return { buffer: Buffer.from(raw, 'base64'), mime, ext: subtype }
}

export async function registrarPonto(input: RegistrarPontoInput) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const condominioId = user.user_metadata?.condominio_id as string | undefined
  if (!condominioId) throw new Error('Condomínio não identificado no perfil')

  // 1) Localiza o cadastro de funcionário do usuário logado
  const { data: funcionario, error: funcErr } = await supabase
    .from('funcionarios')
    .select('id, nome, cpf, pis_pasep, cargo, ativo')
    .eq('perfil_id', user.id)
    .eq('condominio_id', condominioId)
    .single()

  if (funcErr || !funcionario) {
    throw new Error('Você não está cadastrado como funcionário deste condomínio')
  }
  if (!funcionario.ativo) throw new Error('Cadastro de funcionário inativo')

  // 2) Lê configuração do ponto do condomínio
  const { data: config } = (await supabase
    .from('ponto_configuracoes')
    .select('*')
    .eq('condominio_id', condominioId)
    .single()) as { data: PontoConfig | null }

  if (!config) {
    throw new Error(
      'Configuração de ponto não encontrada. Solicite ao síndico cadastrar a localização do condomínio.'
    )
  }

  // 3) Validações de geolocalização
  let dentroGeofence: boolean | null = null
  let distancia: number | null = null
  if (config.exigir_localizacao) {
    if (typeof input.latitude !== 'number' || typeof input.longitude !== 'number') {
      throw new Error('Geolocalização obrigatória — autorize no navegador')
    }
    distancia = distanciaMetros(
      input.latitude,
      input.longitude,
      config.latitude,
      config.longitude
    )
    dentroGeofence = distancia <= config.raio_metros
    if (!dentroGeofence) {
      throw new Error(
        `Você está a ${Math.round(distancia)}m do condomínio. Tolerância: ${config.raio_metros}m.`
      )
    }
  }

  // 4) Foto obrigatória
  let fotoUrl: string | null = null
  let fotoHash: string | null = null
  if (config.exigir_foto) {
    if (!input.fotoBase64) throw new Error('Foto obrigatória para registro de ponto')

    const { buffer, mime, ext } = decodeBase64Image(input.fotoBase64)
    if (buffer.byteLength > 5 * 1024 * 1024) throw new Error('Foto excede 5 MB')

    fotoHash = createHash('sha256').update(buffer).digest('hex')
    const path = `${condominioId}/${funcionario.id}/${Date.now()}-${randomUUID()}.${ext}`

    const { error: upErr } = await supabase.storage
      .from('ponto-fotos')
      .upload(path, buffer, { contentType: mime, upsert: false })
    if (upErr) throw new Error(`Falha ao enviar foto: ${upErr.message}`)

    fotoUrl = path
  }

  // 5) Monta o registro com hash de integridade e nº de comprovante
  const marcadoEm = new Date().toISOString()
  const comprovanteNumero = `${Date.now().toString(36).toUpperCase()}-${randomUUID()
    .slice(0, 8)
    .toUpperCase()}`

  const headerStore = await headers()
  const userAgent = headerStore.get('user-agent') ?? null
  const xff = headerStore.get('x-forwarded-for') ?? null
  const ip = xff?.split(',')[0]?.trim() ?? null

  // hash_registro = sha256(cpf|pis|tipo|marcado_em|comprovante|cnpj)
  const hashSource = [
    funcionario.cpf,
    funcionario.pis_pasep ?? '',
    input.tipo,
    marcadoEm,
    comprovanteNumero,
    config.cnpj_empregador ?? '',
  ].join('|')
  const hashRegistro = createHash('sha256').update(hashSource).digest('hex')

  const { data: registro, error } = await supabase
    .from('registros_ponto')
    .insert({
      condominio_id: condominioId,
      funcionario_id: funcionario.id,
      cpf: funcionario.cpf,
      pis_pasep: funcionario.pis_pasep,
      nome: funcionario.nome,
      cargo: funcionario.cargo,
      tipo: input.tipo,
      origem: 'rep_p_app',
      marcado_em: marcadoEm,
      fuso_horario: config.fuso_horario,
      latitude: input.latitude,
      longitude: input.longitude,
      precisao_metros: input.precisao_metros ?? null,
      distancia_metros: distancia,
      dentro_geofence: dentroGeofence,
      foto_url: fotoUrl,
      foto_hash: fotoHash,
      dispositivo_user_agent: userAgent,
      dispositivo_ip: ip,
      hash_registro: hashRegistro,
      comprovante_numero: comprovanteNumero,
    })
    .select('id, nsr, comprovante_numero, marcado_em, tipo, hash_registro')
    .single()

  if (error) throw error

  revalidatePath('/ponto')
  revalidatePath('/sindico/funcionarios')

  return {
    id: registro.id,
    nsr: registro.nsr,
    comprovante: registro.comprovante_numero,
    hash: registro.hash_registro,
    tipo: registro.tipo,
    marcado_em: registro.marcado_em,
  }
}

export async function listarMeuPontoHoje() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const inicioHoje = new Date()
  inicioHoje.setHours(0, 0, 0, 0)

  const { data: funcionario } = await supabase
    .from('funcionarios')
    .select('id')
    .eq('perfil_id', user.id)
    .single()

  if (!funcionario) return []

  const { data } = await supabase
    .from('registros_ponto')
    .select('id, nsr, tipo, marcado_em, comprovante_numero, dentro_geofence, distancia_metros')
    .eq('funcionario_id', funcionario.id)
    .gte('marcado_em', inicioHoje.toISOString())
    .order('marcado_em', { ascending: true })

  return data ?? []
}
