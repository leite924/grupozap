import { createClient } from '@condoos/supabase/server'
import { SITE_URL } from '@/lib/seo'

export const revalidate = 3600

function escapeXml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export async function GET() {
  const supabase = await createClient()
  const { data: posts } = await supabase
    .from('blog_posts')
    .select('slug, titulo, resumo, publicado_em, atualizado_em, autor_nome')
    .eq('status', 'publicado')
    .eq('noindex', false)
    .order('publicado_em', { ascending: false })
    .limit(50)

  const list = (posts as Array<{
    slug: string
    titulo: string
    resumo: string
    publicado_em: string
    atualizado_em: string
    autor_nome: string
  }> | null) ?? []

  const items = list
    .map(
      (p) => `
    <item>
      <title>${escapeXml(p.titulo)}</title>
      <link>${SITE_URL}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${p.slug}</guid>
      <pubDate>${new Date(p.publicado_em).toUTCString()}</pubDate>
      <author>${escapeXml(p.autor_nome)}</author>
      <description>${escapeXml(p.resumo)}</description>
    </item>`
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog CondoOS</title>
    <link>${SITE_URL}/blog</link>
    <description>Gestão condominial inteligente — leis, finanças, manutenção, segurança e tecnologia.</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${list[0] ? new Date(list[0].publicado_em).toUTCString() : new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
