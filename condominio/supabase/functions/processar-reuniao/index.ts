// CondoOS — Edge Function: processar-reuniao
//
// Pipeline:
//   1. Recebe { gravacao_id }.
//   2. Baixa o áudio do bucket `reunioes-audio` (signed url).
//   3. Envia ao Whisper (OpenAI) para transcrição em pt-BR.
//   4. Envia a transcrição ao LLM (OpenAI / Anthropic) para gerar:
//      - Resumo executivo
//      - Ata formal estruturada
//      - Lista de decisões
//      - Lista de action items
//      - Lista de participantes citados
//   5. Atualiza `gravacoes_reuniao` com tudo.
//
// Variáveis necessárias:
//   - SUPABASE_URL
//   - SUPABASE_SERVICE_ROLE_KEY (service role)
//   - OPENAI_API_KEY                (para Whisper + GPT)
//   - LLM_PROVIDER                  ('openai' | 'anthropic'; default openai)
//   - ANTHROPIC_API_KEY             (opcional, se LLM_PROVIDER=anthropic)
//   - LLM_MODEL                     (opcional; default gpt-4o-mini ou claude-haiku-4-5-20251001)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')
const LLM_PROVIDER = Deno.env.get('LLM_PROVIDER') ?? 'openai'
const LLM_MODEL =
  Deno.env.get('LLM_MODEL') ??
  (LLM_PROVIDER === 'anthropic' ? 'claude-haiku-4-5-20251001' : 'gpt-4o-mini')

const sb = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
})

// =====================================================
// 1. Whisper (OpenAI)
// =====================================================
async function transcrever(audioBlob: Blob, filename: string) {
  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY ausente — Whisper indisponível')

  const form = new FormData()
  form.append('file', audioBlob, filename)
  form.append('model', 'whisper-1')
  form.append('language', 'pt')
  form.append('response_format', 'verbose_json')
  form.append('temperature', '0')

  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
    body: form,
  })
  if (!r.ok) throw new Error(`Whisper falhou: ${r.status} ${await r.text()}`)
  const data = await r.json()
  return {
    text: data.text as string,
    language: data.language as string,
    segments: data.segments as Array<{ id: number; start: number; end: number; text: string }>,
  }
}

// =====================================================
// 2. LLM — gera resumo, ata, decisões, action items
// =====================================================
const PROMPT = `Você é uma assistente especializada em redigir atas e resumos de reuniões de condomínio em português do Brasil.

A partir da transcrição abaixo, gere um JSON com a estrutura:

{
  "resumo": "string — resumo executivo de 2-3 parágrafos",
  "ata": "string em markdown — ata formal estruturada com seções: 1. Abertura, 2. Pauta, 3. Discussões e Deliberações (com cada item discutido), 4. Encaminhamentos, 5. Encerramento. Use linguagem formal jurídico-administrativa.",
  "decisoes": [
    { "titulo": "string", "descricao": "string", "votacao": "string opcional (Aprovado/Rejeitado/X favoráveis, Y contra)" }
  ],
  "acoes": [
    { "responsavel": "string", "descricao": "string", "prazo": "string opcional" }
  ],
  "participantes": ["nome1", "nome2"],
  "topicos": ["tópico breve 1", "tópico breve 2"]
}

Use APENAS o que está na transcrição. NÃO invente dados. Se algum campo não tiver informação, use string/array vazio.
Retorne SOMENTE o JSON, sem markdown, sem explicação.`

async function resumirComOpenAI(transcricao: string) {
  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY ausente')
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: PROMPT },
        { role: 'user', content: transcricao },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    }),
  })
  if (!r.ok) throw new Error(`OpenAI falhou: ${r.status} ${await r.text()}`)
  const data = await r.json()
  return JSON.parse(data.choices[0].message.content)
}

async function resumirComAnthropic(transcricao: string) {
  if (!ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY ausente')
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      max_tokens: 4096,
      system: PROMPT,
      messages: [{ role: 'user', content: transcricao }],
    }),
  })
  if (!r.ok) throw new Error(`Anthropic falhou: ${r.status} ${await r.text()}`)
  const data = await r.json()
  const text = data.content?.[0]?.text ?? ''
  // Algumas vezes vem com texto antes/depois — extrai o primeiro JSON {}
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('Resposta do Claude sem JSON')
  return JSON.parse(match[0])
}

async function resumir(transcricao: string) {
  return LLM_PROVIDER === 'anthropic'
    ? await resumirComAnthropic(transcricao)
    : await resumirComOpenAI(transcricao)
}

// =====================================================
// MAIN
// =====================================================
serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Use POST', { status: 405 })
  }

  let payload: { gravacao_id?: string }
  try {
    payload = await req.json()
  } catch {
    return new Response('JSON inválido', { status: 400 })
  }

  const gravacaoId = payload.gravacao_id
  if (!gravacaoId) {
    return new Response('gravacao_id obrigatório', { status: 400 })
  }

  // Carrega gravação
  const { data: gravacao, error: errGet } = await sb
    .from('gravacoes_reuniao')
    .select('*')
    .eq('id', gravacaoId)
    .single()
  if (errGet || !gravacao) {
    return new Response('Gravação não encontrada', { status: 404 })
  }

  if (!gravacao.audio_storage_path) {
    return new Response('audio_storage_path ausente — faça upload primeiro', { status: 400 })
  }

  // Marca processando
  await sb
    .from('gravacoes_reuniao')
    .update({ status: 'processando', erro: null })
    .eq('id', gravacaoId)

  try {
    // 1. Baixa áudio
    const { data: file, error: dlErr } = await sb.storage
      .from('reunioes-audio')
      .download(gravacao.audio_storage_path)
    if (dlErr || !file) throw new Error(`Download falhou: ${dlErr?.message}`)

    const filename = gravacao.audio_storage_path.split('/').pop() ?? 'audio.mp3'

    // 2. Transcrição
    const trans = await transcrever(file, filename)
    await sb
      .from('gravacoes_reuniao')
      .update({
        transcricao_texto: trans.text,
        transcricao_idioma: trans.language,
        transcricao_segmentos: trans.segments,
        transcrito_em: new Date().toISOString(),
        status: 'transcrita',
      })
      .eq('id', gravacaoId)

    // 3. Resumo + ata
    const resumo = await resumir(trans.text)

    await sb
      .from('gravacoes_reuniao')
      .update({
        resumo_md: resumo.resumo ?? null,
        ata_md: resumo.ata ?? null,
        decisoes: resumo.decisoes ?? [],
        acoes: resumo.acoes ?? [],
        participantes_extraidos: resumo.participantes ?? [],
        resumo_modelo: LLM_MODEL,
        resumo_em: new Date().toISOString(),
        status: 'concluida',
        metadata: { topicos: resumo.topicos ?? [] },
      })
      .eq('id', gravacaoId)

    // Se vinculada a uma assembleia, anexa a ata
    if (gravacao.assembleia_id && resumo.ata) {
      // Cria URL da ata em PDF? Por ora, só registra a URL da transcrição como referência
      // O síndico aprova manualmente via UI.
    }

    return Response.json({ ok: true, gravacao_id: gravacaoId })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[processar-reuniao]', msg)
    await sb
      .from('gravacoes_reuniao')
      .update({ status: 'falhou', erro: msg })
      .eq('id', gravacaoId)
    return Response.json({ ok: false, error: msg }, { status: 500 })
  }
})
