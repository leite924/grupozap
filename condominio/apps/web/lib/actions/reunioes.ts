'use server'

import { createClient } from '@condoos/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { getActiveCondominioId } from '@/lib/active-condominio'

async function requireGestor() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  const role = user.user_metadata?.role
  if (!['sindico', 'admin', 'superadmin'].includes(role)) {
    throw new Error('Acesso negado')
  }
  const condoId = await getActiveCondominioId()
  if (!condoId) throw new Error('Condomínio ativo não definido')
  return { supabase, user, condoId }
}

export async function iniciarReuniao(input: { assembleia_id?: string }) {
  const { supabase, user, condoId } = await requireGestor()

  const { data, error } = await supabase
    .from('gravacoes_reuniao')
    .insert({
      condominio_id: condoId,
      assembleia_id: input.assembleia_id ?? null,
      iniciada_por: user.id,
    })
    .select('id, sala_jitsi, jitsi_domain')
    .single()
  if (error) throw error

  revalidatePath('/sindico/assembleias')
  return data as { id: string; sala_jitsi: string; jitsi_domain: string }
}

export async function encerrarReuniao(input: { gravacao_id: string }) {
  const { supabase } = await requireGestor()

  const { data: g } = await supabase
    .from('gravacoes_reuniao')
    .select('iniciada_em')
    .eq('id', input.gravacao_id)
    .single()

  const iniciada = new Date((g as { iniciada_em: string } | null)?.iniciada_em ?? Date.now())
  const duracao = Math.round((Date.now() - iniciada.getTime()) / 1000)

  const { error } = await supabase
    .from('gravacoes_reuniao')
    .update({ encerrada_em: new Date().toISOString(), duracao_segundos: duracao })
    .eq('id', input.gravacao_id)
  if (error) throw error

  revalidatePath('/sindico/assembleias')
}

/**
 * Recebe o áudio gravado (base64 ou ArrayBuffer) e dispara a Edge Function
 * para transcrever + gerar ata.
 */
export async function uploadAudioEProcessar(input: {
  gravacao_id: string
  audioBase64: string
  contentType?: string
}) {
  const { supabase } = await requireGestor()

  const buffer = Buffer.from(input.audioBase64.replace(/^data:.*;base64,/, ''), 'base64')
  const ext = (input.contentType ?? 'audio/webm').split('/')[1].replace('mp3', 'mp3') ?? 'webm'

  const { data: gravacao } = await supabase
    .from('gravacoes_reuniao')
    .select('condominio_id, id')
    .eq('id', input.gravacao_id)
    .single()
  if (!gravacao) throw new Error('Gravação não encontrada')

  const path = `${(gravacao as any).condominio_id}/${input.gravacao_id}/${Date.now()}.${ext}`

  const { error: upErr } = await supabase.storage
    .from('reunioes-audio')
    .upload(path, buffer, { contentType: input.contentType ?? 'audio/webm', upsert: false })
  if (upErr) throw new Error(`Upload falhou: ${upErr.message}`)

  await supabase
    .from('gravacoes_reuniao')
    .update({
      audio_storage_path: path,
      audio_size_bytes: buffer.byteLength,
      status: 'processando',
    })
    .eq('id', input.gravacao_id)

  // Dispara edge function (fire-and-forget — pode demorar minutos)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const service = createServiceClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  void service.functions
    .invoke('processar-reuniao', { body: { gravacao_id: input.gravacao_id } })
    .catch((e) => console.error('[invoke processar-reuniao]', e))

  revalidatePath('/sindico/assembleias')
}

export async function aprovarAtaParaAssembleia(input: { gravacao_id: string }) {
  const { supabase } = await requireGestor()

  const { data: g } = await supabase
    .from('gravacoes_reuniao')
    .select('assembleia_id, ata_md, audio_storage_path')
    .eq('id', input.gravacao_id)
    .single()

  const grav = g as { assembleia_id: string | null; ata_md: string | null; audio_storage_path: string | null } | null
  if (!grav?.assembleia_id || !grav.ata_md) {
    throw new Error('Sem assembleia vinculada ou ata ainda não gerada')
  }

  // Salva a ata como markdown na assembleia (campo ata_url aceita texto/URL)
  // Para simplicidade, gera uma data URL (em produção, salvar como PDF)
  const blob = Buffer.from(grav.ata_md, 'utf8')
  const path = `${grav.assembleia_id}/ata-gerada-${Date.now()}.md`
  const { error: upErr } = await supabase.storage
    .from('reunioes-audio')
    .upload(path, blob, { contentType: 'text/markdown', upsert: false })
  if (upErr) throw upErr

  const { data: pub } = supabase.storage.from('reunioes-audio').getPublicUrl(path)

  await supabase
    .from('assembleias')
    .update({ ata_url: pub.publicUrl })
    .eq('id', grav.assembleia_id)

  revalidatePath('/sindico/assembleias')
}
