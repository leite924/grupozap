'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@condoos/supabase/client'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from './theme-toggle'
import {
  LogOut,
  LayoutDashboard,
  DollarSign,
  Wrench,
  Users,
  CalendarDays,
  Megaphone,
  FolderOpen,
  HardHat,
  DoorOpen,
  Settings,
  UserCheck,
  Package,
  ClipboardList,
  FileText,
  User,
  Building2,
  TrendingUp,
  CreditCard,
  Headphones,
  Shield,
  Clock,
  IdCard,
  Vote,
  BarChart3,
  type LucideIcon,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

const NAV_ITEMS: Record<string, NavItem[]> = {
  sindico: [
    { label: 'Dashboard',      href: '/sindico/dashboard',     icon: LayoutDashboard },
    { label: 'Financeiro',     href: '/sindico/financeiro',    icon: DollarSign },
    { label: 'Chamados',       href: '/sindico/chamados',      icon: Wrench },
    { label: 'Moradores',      href: '/sindico/moradores',     icon: Users },
    { label: 'Reservas',       href: '/sindico/reservas',      icon: CalendarDays },
    { label: 'Assembleias',    href: '/sindico/assembleias',   icon: Vote },
    { label: 'Enquetes',       href: '/sindico/enquetes',      icon: BarChart3 },
    { label: 'Comunicados',    href: '/sindico/comunicados',   icon: Megaphone },
    { label: 'Documentos',     href: '/sindico/documentos',    icon: FolderOpen },
    { label: 'Prestadores',    href: '/sindico/prestadores',   icon: HardHat },
    { label: 'Funcionários',   href: '/sindico/funcionarios',  icon: IdCard },
    { label: 'Manutenção',     href: '/sindico/manutencao',    icon: Wrench },
    { label: 'Portaria',       href: '/sindico/portaria',      icon: DoorOpen },
    { label: 'Configurações',  href: '/sindico/configuracoes', icon: Settings },
  ],
  portaria: [
    { label: 'Bater Ponto',        href: '/portaria/ponto',       icon: Clock },
    { label: 'Controle de Acesso', href: '/portaria/acesso',      icon: DoorOpen },
    { label: 'Visitantes',         href: '/portaria/visitantes',  icon: UserCheck },
    { label: 'Encomendas',         href: '/portaria/encomendas',  icon: Package },
    { label: 'Ocorrências',        href: '/portaria/ocorrencias', icon: ClipboardList },
  ],
  prestador: [
    { label: 'Chamados',   href: '/prestador/chamados',  icon: Wrench },
    { label: 'Propostas',  href: '/prestador/propostas', icon: FileText },
    { label: 'Agenda',     href: '/prestador/agenda',    icon: CalendarDays },
    { label: 'Meu Perfil', href: '/prestador/perfil',    icon: User },
  ],
  admin: [
    { label: 'Dashboard',   href: '/admin/dashboard',   icon: LayoutDashboard },
    { label: 'Condomínios', href: '/admin/condominios', icon: Building2 },
    { label: 'Relatórios',  href: '/admin/relatorios',  icon: TrendingUp },
    { label: 'Contratos',   href: '/admin/contratos',   icon: ClipboardList },
  ],
  superadmin: [
    { label: 'Condomínios',       href: '/superadmin/condominios', icon: Building2 },
    { label: 'Faturamento',       href: '/superadmin/faturamento', icon: CreditCard },
    { label: 'Suporte',           href: '/superadmin/suporte',     icon: Headphones },
    { label: 'Logs de Auditoria', href: '/superadmin/logs',        icon: ClipboardList },
    { label: 'Admin Panel',       href: '/admin/dashboard',        icon: Shield },
  ],
}

interface PanelSidebarProps {
  panel: string
  title: string
  userName: string
  condominioNome: string
  avatarInitials: string
  primaryColor: string
  switcher?: React.ReactNode
}

export function PanelSidebar({
  panel,
  title,
  userName,
  condominioNome,
  avatarInitials,
  primaryColor,
  switcher,
}: PanelSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const navItems = NAV_ITEMS[panel] ?? []

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-card border-r border-border">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white text-sm font-bold"
          style={{ background: primaryColor }}
        >
          C
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">CondoOS</p>
          <p className="text-xs text-muted-foreground">{title}</p>
        </div>
      </div>

      {/* Condomínio info / switcher */}
      <div className="px-4 py-3 border-b border-border">
        {switcher ? (
          <>
            <p className="text-xs text-muted-foreground mb-1.5">Condomínio ativo</p>
            {switcher}
          </>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">Condomínio</p>
            <p className="text-sm font-medium text-foreground truncate">{condominioNome}</p>
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              style={isActive ? { background: primaryColor } : {}}
            >
              <Icon size={17} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Theme toggle */}
      <div className="px-3 pb-2">
        <ThemeToggle />
      </div>

      {/* User footer */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-white text-sm font-semibold flex-shrink-0"
            style={{ background: primaryColor }}
          >
            {avatarInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{userName}</p>
            <p className="text-xs text-muted-foreground capitalize">{panel}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Sair"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
