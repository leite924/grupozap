import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'

export const metadata: Metadata = {
  title: {
    default: 'Blog CondoOS — Gestão Condominial Inteligente',
    template: '%s | Blog CondoOS',
  },
  description:
    'Tudo sobre gestão condominial: dicas para síndicos, leis e normas, manutenção, finanças, convivência e tecnologia.',
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/blog" className="flex items-center gap-3">
            <Image src="/logo.png" alt="CondoOS" width={36} height={36} priority />
            <div>
              <p className="text-sm font-bold text-gray-900">Blog CondoOS</p>
              <p className="text-xs text-gray-500">Gestão condominial inteligente</p>
            </div>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              Plataforma
            </Link>
            <Link
              href="/login"
              className="h-9 px-4 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 flex items-center"
            >
              Entrar
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-4 py-8 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} CondoOS. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <Link href="/blog" className="hover:text-gray-900">
              Blog
            </Link>
            <a href="/feed.xml" className="hover:text-gray-900">
              RSS
            </a>
            <a href="/sitemap.xml" className="hover:text-gray-900">
              Sitemap
            </a>
            <Link href="/login" className="hover:text-gray-900">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
