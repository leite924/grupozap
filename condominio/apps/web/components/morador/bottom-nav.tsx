'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, DollarSign, Wrench, ShoppingBag, MoreHorizontal } from 'lucide-react'
import { type LucideIcon } from 'lucide-react'

const items: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Início',       href: '/morador/inicio',        icon: Home },
  { label: 'Boleto',       href: '/morador/boleto',        icon: DollarSign },
  { label: 'Chamados',     href: '/morador/chamados',      icon: Wrench },
  { label: 'Mural',        href: '/morador/classificados', icon: ShoppingBag },
  { label: 'Mais',         href: '/morador/mais',          icon: MoreHorizontal },
]

export function MoradorBottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map(item => {
          const isActive = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-3 min-w-[60px] transition-colors ${
                isActive ? 'text-purple-600' : 'text-muted-foreground'
              }`}
            >
              <Icon size={22} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
