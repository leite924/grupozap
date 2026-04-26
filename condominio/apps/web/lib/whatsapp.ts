/**
 * Wrapper para envio de WhatsApp.
 *
 * Suporta dois provedores comuns no Brasil:
 *  - Z-API (https://z-api.io)         — env: ZAPI_INSTANCE_ID, ZAPI_TOKEN
 *  - Twilio (https://twilio.com)       — env: TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM
 *
 * Sem credenciais → modo simulado: loga no console.
 * Sempre persiste em `notificacoes_log` para auditoria.
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'

interface WhatsAppPayload {
  to: string // formato E.164: +5511999999999
  message: string
  template?: string
  destinatarioId?: string
  condominioId: string
}

interface WhatsAppResult {
  ok: boolean
  delivered: boolean // false em modo dev
  providerId?: string
  error?: string
}

function normalizeBR(phone: string): string {
  let p = phone.replace(/\D/g, '')
  if (!p.startsWith('55')) p = '55' + p
  return '+' + p
}

async function viaZApi(payload: WhatsAppPayload) {
  const inst = process.env.ZAPI_INSTANCE_ID
  const token = process.env.ZAPI_TOKEN
  if (!inst || !token) return null
  const url = `https://api.z-api.io/instances/${inst}/token/${token}/send-text`
  const phone = normalizeBR(payload.to).replace('+', '')
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, message: payload.message }),
  })
  const data = await r.json().catch(() => ({}))
  return { ok: r.ok, providerId: data?.zaapId ?? data?.id, status: r.status, raw: data }
}

async function viaTwilio(payload: WhatsAppPayload) {
  const sid = process.env.TWILIO_SID
  const token = process.env.TWILIO_TOKEN
  const from = process.env.TWILIO_FROM // ex.: 'whatsapp:+14155238886'
  if (!sid || !token || !from) return null
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`
  const auth = Buffer.from(`${sid}:${token}`).toString('base64')
  const body = new URLSearchParams({
    From: from,
    To: `whatsapp:${normalizeBR(payload.to)}`,
    Body: payload.message,
  })
  const r = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  })
  const data = await r.json().catch(() => ({}))
  return { ok: r.ok, providerId: data?.sid, status: r.status, raw: data }
}

export async function sendWhatsApp(payload: WhatsAppPayload): Promise<WhatsAppResult> {
  // Tenta Z-API primeiro (custo mais baixo no Brasil), fallback Twilio
  let attempt = await viaZApi(payload)
  if (!attempt) attempt = await viaTwilio(payload)

  let result: WhatsAppResult

  if (!attempt) {
    console.log('═════════════════════════════════════════════')
    console.log('📱 [DEV — sem ZAPI/Twilio configurado] WhatsApp simulado:')
    console.log('   Para:', payload.to)
    console.log('   Mensagem:', payload.message.slice(0, 200))
    console.log('═════════════════════════════════════════════')
    result = { ok: true, delivered: false }
  } else {
    result = {
      ok: attempt.ok,
      delivered: attempt.ok,
      providerId: attempt.providerId,
      error: attempt.ok ? undefined : `Status ${attempt.status}`,
    }
  }

  // Log em notificacoes_log via service role
  try {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )
    await supabase.from('notificacoes_log').insert({
      condominio_id: payload.condominioId,
      destinatario_id: payload.destinatarioId,
      destinatario_telefone: payload.to,
      canal: 'whatsapp',
      template: payload.template,
      conteudo: payload.message,
      status: result.delivered ? 'enviado' : result.ok ? 'enfileirado' : 'falhou',
      provider_id: result.providerId,
      erro: result.error,
      enviado_em: result.delivered ? new Date().toISOString() : null,
    })
  } catch (e) {
    console.error('[WhatsApp] erro ao logar:', e)
  }

  return result
}

// Templates prontos
export const WHATSAPP_TEMPLATES = {
  cobranca_d3: (nome: string, valor: number, vencimento: string, link: string) =>
    `Olá ${nome}! 👋\n\nLembrete amigável: o boleto do condomínio no valor de R$ ${valor.toFixed(2)} vence em ${vencimento}.\n\nPague em segundos pelo PIX:\n${link}\n\nCondoOS — Gestão Inteligente`,
  cobranca_d1: (nome: string, valor: number, link: string) =>
    `Oi ${nome}, o boleto condominial venceu ontem. Para evitar juros, regularize hoje:\n\nValor: R$ ${valor.toFixed(2)}\nLink: ${link}\n\nQualquer dúvida, é só responder esta mensagem.`,
  cobranca_d7: (nome: string, valor: number, link: string) =>
    `${nome}, sua cota condominial está em atraso há mais de 7 dias.\n\nValor atualizado (com multa de 2% e juros): R$ ${valor.toFixed(2)}\n${link}\n\nPodemos conversar? Estamos disponíveis para parcelamento.`,
  comunicado: (titulo: string, conteudo: string) =>
    `📢 *${titulo}*\n\n${conteudo}\n\n— Síndico do condomínio`,
  reserva_aprovada: (area: string, data: string) =>
    `✅ Sua reserva de *${area}* em ${data} foi aprovada!\n\nLembre-se das regras de uso e bom evento!`,
  encomenda: (codigo: string, remetente: string) =>
    `📦 Você tem uma encomenda na portaria!\n\nRemetente: ${remetente}\nCódigo: ${codigo}\n\nRetire no horário de portaria.`,
}
