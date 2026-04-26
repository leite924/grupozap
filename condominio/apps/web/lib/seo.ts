import type { Metadata } from 'next'

export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
export const SITE_NAME = 'CondoOS'
export const SITE_DEFAULT_DESCRIPTION =
  'Plataforma de gestão condominial inteligente. Síndicos, administradoras, porteiros e moradores em um só lugar.'

export interface PostSEO {
  slug: string
  titulo: string
  resumo: string
  capa_url: string | null
  capa_alt: string | null
  autor_nome: string
  autor_avatar: string | null
  publicado_em: string | null
  atualizado_em: string
  seo_title: string | null
  seo_description: string | null
  canonical_url: string | null
  noindex: boolean
  tempo_leitura_min: number | null
}

export function postCanonical(slug: string) {
  return `${SITE_URL}/blog/${slug}`
}

export function buildPostMetadata(post: PostSEO): Metadata {
  const url = post.canonical_url ?? postCanonical(post.slug)
  const title = post.seo_title ?? post.titulo
  const description = post.seo_description ?? post.resumo
  const image = post.capa_url ?? `${SITE_URL}/og-default.png`

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: post.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: 'pt_BR',
      images: [{ url: image, alt: post.capa_alt ?? post.titulo }],
      publishedTime: post.publicado_em ?? undefined,
      modifiedTime: post.atualizado_em,
      authors: [post.autor_nome],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export function buildArticleJsonLd(post: PostSEO & { conteudo_md: string }) {
  const url = post.canonical_url ?? postCanonical(post.slug)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: post.seo_title ?? post.titulo,
    description: post.seo_description ?? post.resumo,
    image: post.capa_url ? [post.capa_url] : undefined,
    datePublished: post.publicado_em,
    dateModified: post.atualizado_em,
    author: {
      '@type': 'Organization',
      name: post.autor_nome,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-192.png` },
    },
    wordCount: post.conteudo_md.split(/\s+/).length,
    inLanguage: 'pt-BR',
  }
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url,
    })),
  }
}

export function buildBlogJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog`,
    url: `${SITE_URL}/blog`,
    name: `Blog ${SITE_NAME}`,
    description: SITE_DEFAULT_DESCRIPTION,
    inLanguage: 'pt-BR',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-192.png` },
    },
  }
}

export function calcularTempoLeitura(texto: string): number {
  const palavras = texto.split(/\s+/).length
  return Math.max(1, Math.round(palavras / 230))
}
