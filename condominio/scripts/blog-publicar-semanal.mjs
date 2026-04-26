#!/usr/bin/env node
/**
 * Publicação semanal automática.
 *
 * Estratégia:
 *  1. Promove posts agendados cuja data já passou (publicar_posts_agendados()).
 *  2. Se há posts em rascunho com data futura agendada → ok, espera.
 *  3. Se NÃO há nada agendado e existe rascunho disponível → agenda 1 para hoje.
 *  4. Pinga Google e Bing (IndexNow) para indexar.
 *
 * Modos de uso:
 *  - GitHub Actions semanal (cron) — recomendado.
 *  - cron local: 0 9 * * 1 node scripts/blog-publicar-semanal.mjs
 *  - manual: node scripts/blog-publicar-semanal.mjs
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadEnv() {
  const envPath = resolve(__dirname, '../apps/web/.env.local')
  try {
    const raw = readFileSync(envPath, 'utf8')
    const env = {}
    for (const line of raw.split('\n')) {
      const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/)
      if (m) env[m[1]] = m[2].trim()
    }
    return env
  } catch {
    // Em CI o .env.local não existe — usa variáveis de ambiente do sistema
    return process.env
  }
}

const env = { ...loadEnv(), ...process.env }

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY
const APP_URL = env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
const SITEMAP_URL = `${APP_URL}/sitemap.xml`

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes')
  process.exit(1)
}

const sb = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function promoverAgendados() {
  const { data, error } = await sb.rpc('publicar_posts_agendados')
  if (error) throw error
  return data ?? 0
}

async function temAgendamentoAtivo() {
  const { count } = await sb
    .from('blog_posts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'agendado')
    .gte('agendado_para', new Date().toISOString())
  return (count ?? 0) > 0
}

async function pegarProximoRascunho() {
  const { data } = await sb
    .from('blog_posts')
    .select('id, slug, titulo')
    .eq('status', 'rascunho')
    .order('criado_em', { ascending: true })
    .limit(1)
    .maybeSingle()
  return data
}

async function agendarPost(id, dataISO) {
  const { error } = await sb
    .from('blog_posts')
    .update({ status: 'agendado', agendado_para: dataISO })
    .eq('id', id)
  if (error) throw error
}

async function pingarMotoresDeBusca() {
  const results = []

  // 1) Google (legado mas ainda funcional)
  try {
    const r = await fetch(
      `https://www.google.com/ping?sitemap=${encodeURIComponent(SITEMAP_URL)}`
    )
    results.push({ engine: 'google', ok: r.ok, status: r.status })
  } catch (e) {
    results.push({ engine: 'google', ok: false, error: String(e) })
  }

  // 2) Bing — Yandex / IndexNow (precisa de chave; opcional)
  const indexNowKey = env.INDEXNOW_KEY
  if (indexNowKey) {
    try {
      // Lista as URLs publicadas hoje
      const hoje = new Date()
      hoje.setHours(0, 0, 0, 0)
      const { data: postsHoje } = await sb
        .from('blog_posts')
        .select('slug')
        .eq('status', 'publicado')
        .gte('publicado_em', hoje.toISOString())

      const urlList = (postsHoje ?? []).map((p) => `${APP_URL}/blog/${p.slug}`)
      if (urlList.length > 0) {
        const host = new URL(APP_URL).host
        const r = await fetch('https://api.indexnow.org/indexnow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({
            host,
            key: indexNowKey,
            keyLocation: `${APP_URL}/${indexNowKey}.txt`,
            urlList,
          }),
        })
        results.push({ engine: 'indexnow', ok: r.ok, status: r.status, urls: urlList.length })
      }
    } catch (e) {
      results.push({ engine: 'indexnow', ok: false, error: String(e) })
    }
  }

  return results
}

async function main() {
  console.log(`—— Publicação semanal do blog (${new Date().toISOString()}) ——\n`)

  // 1) Promove agendados que venceram
  const promovidos = await promoverAgendados()
  console.log(`✓ Promovidos automaticamente: ${promovidos}`)

  // 2) Verifica se já há agendamento ativo
  const jaAgendado = await temAgendamentoAtivo()

  if (jaAgendado) {
    console.log('ℹ Já existe post agendado — não há nada a fazer agora.')
  } else {
    // 3) Pega próximo rascunho e agenda para AGORA (publica imediato)
    const rascunho = await pegarProximoRascunho()
    if (rascunho) {
      await agendarPost(rascunho.id, new Date().toISOString())
      console.log(`📝 Publicando rascunho: ${rascunho.titulo} (${rascunho.slug})`)
      // promove imediatamente
      await promoverAgendados()
    } else {
      console.log('ℹ Não há rascunhos disponíveis. Considere adicionar mais posts.')
    }
  }

  // 4) Pingar motores de busca
  console.log('\n🔔 Pingando motores de busca...')
  const pings = await pingarMotoresDeBusca()
  for (const p of pings) {
    console.log(`  ${p.ok ? '✓' : '✗'} ${p.engine}: ${p.status ?? p.error}`)
  }

  console.log('\n✅ Concluído.')
}

main().catch((e) => {
  console.error('❌ Erro:', e.message ?? e)
  process.exit(1)
})
