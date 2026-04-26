import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@condoos/supabase/middleware'

const publicRoutes = ['/login', '/cadastro', '/recuperar-senha', '/convite']

const roleRoutes: Record<string, string[]> = {
  sindico: ['/sindico'],
  porteiro: ['/portaria'],
  morador: ['/morador'],
  prestador: ['/prestador'],
  // Admin (administradora) opera N condomínios — pode acessar /admin (gestão multi-condo)
  // e /sindico (operação do condomínio ativo)
  admin: ['/admin', '/sindico'],
  superadmin: ['/superadmin', '/admin', '/sindico'],
}

const roleHome: Record<string, string> = {
  sindico: '/sindico/dashboard',
  porteiro: '/portaria/acesso',
  morador: '/morador/inicio',
  prestador: '/prestador/chamados',
  admin: '/admin/condominios',
  superadmin: '/superadmin/condominios',
}

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  // Landing page: allow everyone (logged-in users handled by page.tsx)
  if (path === '/') {
    return supabaseResponse
  }

  // Public routes: redirect logged-in users to their dashboard
  if (publicRoutes.some((r) => path.startsWith(r))) {
    if (user) {
      const role = user.user_metadata?.role as string
      const home = roleHome[role] ?? '/login'
      return NextResponse.redirect(new URL(home, request.url))
    }
    return supabaseResponse
  }

  // Require auth
  if (!user) {
    const url = new URL('/login', request.url)
    url.searchParams.set('redirect', path)
    return NextResponse.redirect(url)
  }

  const role = user.user_metadata?.role as string

  // Superadmin can access everything
  if (role === 'superadmin') return supabaseResponse

  // Check role-based access
  const allowedPrefixes = roleRoutes[role] ?? []
  const isAllowed = allowedPrefixes.some((prefix) => path.startsWith(prefix))

  if (!isAllowed) {
    const home = roleHome[role] ?? '/login'
    return NextResponse.redirect(new URL(home, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|icon-.*|api/webhooks|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
