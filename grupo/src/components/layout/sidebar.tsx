"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Rocket,
  Users,
  MessageSquare,
  BarChart3,
  Plug,
  Settings,
  Zap,
  ChevronRight,
  LogOut,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/actions/auth";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campanhas", icon: Rocket },
  { href: "/groups", label: "Grupos", icon: Users },
  { href: "/whatsapp", label: "WhatsApp", icon: Smartphone },
  { href: "/messages", label: "Mensagens", icon: MessageSquare },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/integrations", label: "Integrações", icon: Plug },
  { href: "/settings", label: "Configurações", icon: Settings },
];

interface SidebarProps {
  userName?: string;
  userEmail?: string;
  userInitials?: string;
  plan?: string;
}

export function Sidebar({ userName = "Usuário", userEmail = "", userInitials = "U", plan = "Pro" }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-[#0f0f1a] text-white z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600">
          <Zap className="h-5 w-5 text-white" fill="white" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight">MeteorHub</span>
          <p className="text-[10px] text-white/40 -mt-0.5">Gestão de Lançamentos</p>
        </div>
      </div>

      {/* Plan badge */}
      <div className="mx-4 mt-4 mb-2 rounded-lg bg-purple-600/20 border border-purple-500/30 px-3 py-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-purple-300">Plano {plan}</span>
          <span className="text-[10px] text-purple-400/70">5 campanhas</span>
        </div>
        <div className="mt-1.5 h-1 rounded-full bg-white/10">
          <div className="h-full w-2/5 rounded-full bg-purple-500" />
        </div>
        <p className="mt-1 text-[10px] text-white/40">2 de 5 campanhas ativas</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-purple-600 text-white shadow-lg shadow-purple-600/25"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
              {isActive && <ChevronRight className="ml-auto h-3 w-3 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="px-4 py-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-xs font-bold shrink-0">
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{userName}</p>
            <p className="text-[11px] text-white/40 truncate">{userEmail}</p>
          </div>
        </div>
        <Link
          href="/admin"
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Painel Admin
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair da conta
          </button>
        </form>
      </div>
    </aside>
  );
}
