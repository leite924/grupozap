import { createClient } from '@condoos/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import { buildBlogJsonLd, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Blog CondoOS — Gestão condominial inteligente',
  description:
    'Conteúdo prático para síndicos, administradoras e moradores: leis, finanças, manutenção, segurança, pets, assembleias e tecnologia.',
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blog`,
    title: 'Blog CondoOS',
    description: 'Gestão condominial inteligente — tudo o que síndicos e moradores precisam saber.',
    siteName: 'CondoOS',
    locale: 'pt_BR',
  },
}

// Revalida a página a cada 1 hora (ISR)
export const revalidate = 3600

export default async function BlogIndex() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('blog_posts')
    .select(
      'slug, titulo, subtitulo, resumo, capa_url, capa_alt, autor_nome, publicado_em, tempo_leitura_min, tag_principal_id, blog_tags:tag_principal_id(slug, nome)'
    )
    .eq('status', 'publicado')
    .eq('noindex', false)
    .order('publicado_em', { ascending: false })
    .limit(50)

  const lista = (posts as any) ?? []
  const destaque = lista[0]
  const restantes = lista.slice(1)

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBlogJsonLd()) }}
      />

      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">Blog CondoOS</h1>
        <p className="text-lg text-gray-600 max-w-2xl">
          Conteúdo prático sobre gestão condominial — leis, finanças, manutenção, segurança e
          tecnologia para síndicos, administradoras e moradores.
        </p>
      </div>

      {lista.length === 0 && (
        <p className="py-16 text-center text-gray-500">Em breve, conteúdos disponíveis.</p>
      )}

      {destaque && (
        <Link
          href={`/blog/${destaque.slug}`}
          className="block group rounded-2xl border border-gray-200 overflow-hidden bg-white hover:shadow-lg transition mb-10"
        >
          {destaque.capa_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={destaque.capa_url}
              alt={destaque.capa_alt ?? destaque.titulo}
              loading="lazy"
              className="w-full h-72 object-cover"
            />
          )}
          <div className="p-6 md:p-8">
            {destaque.blog_tags?.nome && (
              <span className="inline-block text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">
                {destaque.blog_tags.nome}
              </span>
            )}
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 group-hover:text-blue-700 transition mb-2">
              {destaque.titulo}
            </h2>
            {destaque.subtitulo && (
              <p className="text-gray-600 mb-3">{destaque.subtitulo}</p>
            )}
            <p className="text-gray-700 leading-relaxed">{destaque.resumo}</p>
            <p className="mt-4 text-xs text-gray-500">
              {destaque.publicado_em
                ? new Date(destaque.publicado_em).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })
                : ''}{' '}
              · {destaque.tempo_leitura_min ?? 5} min · {destaque.autor_nome}
            </p>
          </div>
        </Link>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {restantes.map((p: any) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="group rounded-xl border border-gray-200 overflow-hidden bg-white hover:shadow-md transition"
          >
            {p.capa_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.capa_url}
                alt={p.capa_alt ?? p.titulo}
                loading="lazy"
                className="w-full h-44 object-cover"
              />
            )}
            <div className="p-5">
              {p.blog_tags?.nome && (
                <span className="inline-block text-[10px] font-semibold text-blue-700 uppercase tracking-wider mb-1.5">
                  {p.blog_tags.nome}
                </span>
              )}
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition mb-2">
                {p.titulo}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-3">{p.resumo}</p>
              <p className="mt-3 text-[11px] text-gray-500">
                {p.publicado_em
                  ? new Date(p.publicado_em).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : ''}{' '}
                · {p.tempo_leitura_min ?? 5} min de leitura
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
