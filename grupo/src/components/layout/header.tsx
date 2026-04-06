"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  Search,
  Plus,
  X,
  Rocket,
  Users,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockCampaigns, mockGroups, mockMessages } from "@/lib/mock-data";

interface HeaderProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

const notifications = [
  {
    id: "n1",
    type: "warning",
    title: "Grupo quase cheio",
    body: "Tráfego Pago 2.0 — VIP #01 está em 99% da capacidade",
    time: "há 5 min",
    read: false,
    href: "/groups",
  },
  {
    id: "n2",
    type: "success",
    title: "Mensagem enviada",
    body: "Mensagem de antecipação enviada para 42 grupos",
    time: "há 2h",
    read: false,
    href: "/messages",
  },
  {
    id: "n3",
    type: "info",
    title: "Venda rastreada — Hotmart",
    body: "Nova compra de R$ 497 via grupo VIP #03",
    time: "há 3h",
    read: true,
    href: "/analytics",
  },
  {
    id: "n4",
    type: "warning",
    title: "Score de saúde crítico",
    body: "Grupo VIP #06 caiu para score 58 — atenção necessária",
    time: "há 5h",
    read: true,
    href: "/groups",
  },
];

const iconMap = {
  warning: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
  success: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  info: <Info className="h-4 w-4 text-blue-500" />,
};

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      handler();
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

export function Header({ title, description, action }: HeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(["n3", "n4"]);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useClickOutside(searchRef, () => { setSearchOpen(false); setSearchQuery(""); });
  useClickOutside(notifRef, () => setNotifOpen(false));

  const unread = notifications.filter((n) => !readIds.includes(n.id)).length;

  const results = searchQuery.trim().length >= 2
    ? [
        ...mockCampaigns
          .filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .slice(0, 3)
          .map((c) => ({ type: "campaign", label: c.name, sub: c.product, href: `/campaigns/${c.id}` })),
        ...mockGroups
          .filter((g) => g.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .slice(0, 3)
          .map((g) => ({ type: "group", label: g.name, sub: g.campaignName, href: "/groups" })),
        ...mockMessages
          .filter((m) => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
          .slice(0, 2)
          .map((m) => ({ type: "message", label: m.content.slice(0, 60) + "…", sub: m.targetLabel, href: "/messages" })),
      ]
    : [];

  const typeIcon: Record<string, React.ReactNode> = {
    campaign: <Rocket className="h-3.5 w-3.5 text-purple-500" />,
    group: <Users className="h-3.5 w-3.5 text-blue-500" />,
    message: <MessageSquare className="h-3.5 w-3.5 text-green-500" />,
  };

  const handleAction = () => {
    if (action?.onClick) { action.onClick(); return; }
    if (action?.href) { router.push(action.href); return; }
    // Default actions by page title
    if (title === "Campanhas" || title === "Dashboard") router.push("/campaigns");
    else if (title === "Grupos") router.push("/groups");
    else if (title === "Mensagens") router.push("/messages");
  };

  const markAllRead = () => setReadIds(notifications.map((n) => n.id));

  return (
    <header className="flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-white sticky top-0 z-30">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div ref={searchRef} className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Buscar campanhas, grupos..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            className="pl-9 pr-4 h-9 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white w-56 transition-all"
          />

          {/* Search dropdown */}
          {searchOpen && searchQuery.length >= 2 && (
            <div className="absolute top-full right-0 mt-1.5 w-80 rounded-xl border border-gray-200 bg-white shadow-lg z-50 overflow-hidden">
              {results.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-gray-400">
                  Nenhum resultado para &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {results.map((r, i) => (
                    <li key={i}>
                      <Link
                        href={r.href}
                        onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                          {typeIcon[r.type]}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{r.label}</p>
                          <p className="text-xs text-gray-400 truncate">{r.sub}</p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-gray-300 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-purple-600 ring-2 ring-white" />
            )}
          </button>

          {/* Notification dropdown */}
          {notifOpen && (
            <div className="absolute top-full right-0 mt-1.5 w-80 rounded-xl border border-gray-200 bg-white shadow-lg z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">Notificações</p>
                  {unread > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </div>
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-purple-600 hover:underline"
                  >
                    Marcar todas como lidas
                  </button>
                )}
              </div>

              <ul className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                {notifications.map((n) => {
                  const isRead = readIds.includes(n.id);
                  return (
                    <li key={n.id}>
                      <Link
                        href={n.href}
                        onClick={() => {
                          setReadIds((r) => [...new Set([...r, n.id])]);
                          setNotifOpen(false);
                        }}
                        className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${!isRead ? "bg-purple-50/50" : ""}`}
                      >
                        <span className="mt-0.5 shrink-0">{iconMap[n.type as keyof typeof iconMap]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className={`text-sm font-medium truncate ${isRead ? "text-gray-600" : "text-gray-900"}`}>
                              {n.title}
                            </p>
                            {!isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-purple-500" />}
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>
                          <p className="text-[10px] text-gray-300 mt-1">{n.time}</p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="px-4 py-2.5 border-t border-gray-100">
                <Link
                  href="/settings"
                  className="text-xs text-gray-400 hover:text-purple-600 transition-colors"
                  onClick={() => setNotifOpen(false)}
                >
                  Configurar notificações →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Action button */}
        {action && (
          <Button size="sm" className="gap-1.5" onClick={handleAction}>
            <Plus className="h-4 w-4" />
            {action.label}
          </Button>
        )}
      </div>
    </header>
  );
}
