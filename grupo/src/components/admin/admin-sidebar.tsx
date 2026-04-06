"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Smartphone,
  Mail,
  HeartPulse,
  Zap,
  ChevronRight,
  BadgeDollarSign,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Visão Geral", icon: LayoutDashboard, exact: true },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/planos", label: "Planos & MRR", icon: BadgeDollarSign },
  { href: "/admin/pagamentos", label: "Pagamentos", icon: CreditCard },
  { href: "/admin/uazapi", label: "Config UazAPI", icon: Smartphone },
  { href: "/admin/templates", label: "Templates", icon: Mail },
  { href: "/admin/recuperacao", label: "Recuperação", icon: HeartPulse },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-[#0a0a14] text-white z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600">
          <Zap className="h-5 w-5 text-white" fill="white" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight">MeteorHub</span>
          <p className="text-[10px] text-red-400 -mt-0.5 font-semibold uppercase tracking-wider">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/25"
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

      {/* Back to dashboard */}
      <div className="px-4 py-4 border-t border-white/10">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/40 hover:text-white hover:bg-white/5 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao painel do cliente
        </Link>
      </div>
    </aside>
  );
}
