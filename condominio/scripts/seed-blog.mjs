#!/usr/bin/env node
/**
 * Seed inicial dos 12 posts do blog. Idempotente — pode rodar várias vezes.
 *
 * Uso: node scripts/seed-blog.mjs
 *
 * Os posts são publicados de forma escalonada (um por dia, do mais antigo para o atual)
 * para criar profundidade de histórico e melhor sinal SEO.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { POSTS } from './blog-posts.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadEnv() {
  const envPath = resolve(__dirname, '../apps/web/.env.local')
  const raw = readFileSync(envPath, 'utf8')
  const env = {}
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/)
    if (m) env[m[1]] = m[2].trim()
  }
  return env
}

const env = loadEnv()
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function calcReadTime(md) {
  const palavras = md.split(/\s+/).filter(Boolean).length
  return Math.max(3, Math.round(palavras / 230))
}

async function main() {
  console.log('—— Seed do blog CondoOS ——\n')

  // 1) Carrega tags por slug
  const { data: tags, error: tagsErr } = await sb.from('blog_tags').select('id, slug')
  if (tagsErr) throw tagsErr
  const tagBySlug = Object.fromEntries(tags.map((t) => [t.slug, t.id]))

  // 2) Cria posts escalonados — um por dia, terminando hoje
  const now = new Date()
  const totalPosts = POSTS.length
  let inseridos = 0
  let atualizados = 0

  for (let i = 0; i < totalPosts; i++) {
    const post = POSTS[i]
    const tagId = tagBySlug[post.tag] ?? null

    // Publicado entre N dias atrás (mais antigo) e hoje (mais recente)
    const diasAtras = totalPosts - i - 1
    const publicadoEm = new Date(now.getTime() - diasAtras * 24 * 60 * 60 * 1000)

    const palavras = post.conteudo_md.split(/\s+/).filter(Boolean).length
    const tempo = calcReadTime(post.conteudo_md)

    const payload = {
      slug: post.slug,
      titulo: post.titulo,
      subtitulo: post.subtitulo ?? null,
      resumo: post.resumo,
      conteudo_md: post.conteudo_md,
      capa_url: post.capa_url ?? null,
      capa_alt: post.capa_alt ?? null,
      autor_nome: post.autor_nome ?? 'Equipe CondoOS',
      autor_avatar: post.autor_avatar ?? null,
      status: 'publicado',
      publicado_em: publicadoEm.toISOString(),
      seo_title: post.seo_title ?? null,
      seo_description: post.seo_description ?? null,
      tempo_leitura_min: tempo,
      tag_principal_id: tagId,
    }

    const { data: existente } = await sb
      .from('blog_posts')
      .select('id')
      .eq('slug', post.slug)
      .maybeSingle()

    if (existente) {
      const { error } = await sb.from('blog_posts').update(payload).eq('id', existente.id)
      if (error) throw error
      atualizados++
      console.log(`  ↻ atualizado: ${post.slug}  (${palavras} palavras, ${tempo}min, ${publicadoEm.toLocaleDateString('pt-BR')})`)
    } else {
      const { error } = await sb.from('blog_posts').insert(payload)
      if (error) throw error
      inseridos++
      console.log(`  + inserido:   ${post.slug}  (${palavras} palavras, ${tempo}min, ${publicadoEm.toLocaleDateString('pt-BR')})`)
    }
  }

  console.log(`\n✅ Seed concluído. ${inseridos} novos, ${atualizados} atualizados.`)
  console.log(`📍 Acesse em: ${env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/blog\n`)
}

main().catch((e) => {
  console.error('❌ Erro:', e.message ?? e)
  process.exit(1)
})
