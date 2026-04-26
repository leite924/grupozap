import { createClient } from '@condoos/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  buildPostMetadata,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  postCanonical,
  SITE_URL,
} from '@/lib/seo'
import { renderMarkdown } from '@/lib/markdown'

export const revalidate = 3600 // ISR: revalida a cada 1h

async function fetchPost(slug: string) {
  const supabase = await createClient()
  const { data: post } = await supabase
    .from('blog_posts')
    .select('*, blog_tags:tag_principal_id(slug, nome)')
    .eq('slug', slug)
    .eq('status', 'publicado')
    .maybeSingle()
  return post as any
}

export async function generateStaticParams() {
  // Usa service role direto — generateStaticParams roda fora de request scope
  // e o helper de server.ts depende de cookies().
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return []
  const sb = createServiceClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data } = await sb
    .from('blog_posts')
    .select('slug')
    .eq('status', 'publicado')
    .eq('noindex', false)
  return ((data as Array<{ slug: string }> | null) ?? []).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) return { title: 'Post não encontrado' }
  return buildPostMetadata(post)
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) notFound()

  const supabase = await createClient()

  // Posts relacionados (mesma tag, exclui o atual, mais recentes)
  const { data: relacionados } = post.tag_principal_id
    ? await supabase
        .from('blog_posts')
        .select('slug, titulo, resumo, capa_url, publicado_em')
        .eq('status', 'publicado')
        .eq('tag_principal_id', post.tag_principal_id)
        .neq('id', post.id)
        .order('publicado_em', { ascending: false })
        .limit(3)
    : { data: [] }

  // Incrementa views (best-effort)
  void supabase.rpc('increment_post_views', { p_slug: slug }).then(() => {})

  const html = renderMarkdown(post.conteudo_md ?? '')

  const articleJsonLd = buildArticleJsonLd(post)
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Início', url: SITE_URL },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    { name: post.titulo, url: postCanonical(post.slug) },
  ])

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav className="text-xs text-gray-500 mb-6">
        <Link href="/blog" className="hover:text-gray-900">
          ← Voltar ao blog
        </Link>
      </nav>

      <article>
        {post.blog_tags?.nome && (
          <span className="inline-block text-xs font-semibold text-blue-700 uppercase tracking-wider mb-3">
            {post.blog_tags.nome}
          </span>
        )}
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-3">
          {post.titulo}
        </h1>
        {post.subtitulo && (
          <p className="text-lg md:text-xl text-gray-600 leading-relaxed mb-5">{post.subtitulo}</p>
        )}
        <div className="flex items-center gap-3 text-sm text-gray-500 border-b border-gray-200 pb-5 mb-8">
          {post.autor_avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.autor_avatar}
              alt={post.autor_nome}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
              {post.autor_nome?.[0] ?? 'C'}
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">{post.autor_nome}</p>
            <p className="text-xs">
              {post.publicado_em &&
                new Date(post.publicado_em).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
              · {post.tempo_leitura_min ?? 5} min de leitura
            </p>
          </div>
        </div>

        {post.capa_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.capa_url}
            alt={post.capa_alt ?? post.titulo}
            className="w-full rounded-2xl mb-8 object-cover max-h-[420px]"
          />
        )}

        <div
          className="prose prose-blue max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <div className="mt-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-6 md:p-8">
          <h3 className="text-xl md:text-2xl font-bold mb-2">
            Pronto para modernizar a gestão do seu condomínio?
          </h3>
          <p className="text-blue-100 mb-4 text-sm md:text-base">
            CondoOS é a plataforma completa para síndicos, administradoras e moradores. Assembleias
            digitais, ponto eletrônico, finanças e muito mais.
          </p>
          <Link
            href="/login"
            className="inline-flex h-10 px-5 items-center rounded-lg bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50"
          >
            Conhecer a plataforma →
          </Link>
        </div>
      </article>

      {(relacionados as Array<any> | undefined)?.length ? (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-5">Continue lendo</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(relacionados as Array<any>).map((r) => (
              <Link
                key={r.slug}
                href={`/blog/${r.slug}`}
                className="rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition"
              >
                {r.capa_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.capa_url} alt="" className="w-full h-32 object-cover" loading="lazy" />
                )}
                <div className="p-4">
                  <p className="text-sm font-bold text-gray-900 line-clamp-2">{r.titulo}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{r.resumo}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  )
}
