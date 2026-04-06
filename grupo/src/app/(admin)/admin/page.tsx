import {
  Users,
  BadgeDollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

const kpis = [
  { label: "MRR Total", value: "R$ 47.832", change: "+12%", up: true, icon: BadgeDollarSign, color: "text-green-600", bg: "bg-green-50" },
  { label: "Clientes Ativos", value: "183", change: "+8 este mês", up: true, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { label: "Churn do Mês", value: "4,2%", change: "+0.8%", up: false, icon: TrendingDown, color: "text-red-500", bg: "bg-red-50" },
  { label: "ARR Projetado", value: "R$ 573.984", change: "Anual", up: true, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
];

const recentActivity = [
  { type: "new", text: "Carlos Silva assinou o plano Scale", time: "2 min atrás", icon: CheckCircle2, color: "text-green-500" },
  { type: "churn", text: "Ana Pereira cancelou o plano Pro", time: "1h atrás", icon: TrendingDown, color: "text-red-500" },
  { type: "upgrade", text: "Rafael Torres fez upgrade Starter → Pro", time: "3h atrás", icon: ArrowUpRight, color: "text-purple-500" },
  { type: "alert", text: "3 clientes com pagamento em atraso", time: "5h atrás", icon: AlertTriangle, color: "text-amber-500" },
  { type: "new", text: "Mariana Costa assinou o plano Starter", time: "Ontem", icon: CheckCircle2, color: "text-green-500" },
  { type: "new", text: "Diego Alves assinou o plano Agency", time: "Ontem", icon: CheckCircle2, color: "text-green-500" },
];

const planDistribution = [
  { name: "Starter", count: 72, revenue: 6984, color: "bg-gray-400" },
  { name: "Pro", count: 89, revenue: 26433, color: "bg-purple-500" },
  { name: "Scale", count: 18, revenue: 12546, color: "bg-blue-500" },
  { name: "Agency", count: 4, revenue: 5988, color: "bg-red-500" },
];

const totalClients = planDistribution.reduce((a, p) => a + p.count, 0);

export default function AdminPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Visão Geral</h1>
        <p className="text-sm text-gray-500 mt-1">Resumo do negócio em tempo real</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((k) => (
          <Card key={k.label} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">{k.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{k.value}</p>
                  <p className={`text-xs mt-1 font-medium ${k.up ? "text-green-600" : "text-red-500"}`}>
                    {k.change}
                  </p>
                </div>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${k.bg}`}>
                  <k.icon className={`h-5 w-5 ${k.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Distribuição de planos */}
        <Card className="border-0 shadow-sm xl:col-span-2">
          <CardHeader>
            <CardTitle>Distribuição de Planos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {planDistribution.map((plan) => (
              <div key={plan.name}>
                <div className="flex items-center justify-between mb-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${plan.color}`} />
                    <span className="font-medium text-gray-700">{plan.name}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-gray-500">{plan.count} clientes</span>
                    <span className="font-semibold text-gray-900">R$ {plan.revenue.toLocaleString("pt-BR")}/mês</span>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${plan.color}`}
                    style={{ width: `${(plan.count / totalClients) * 100}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-sm">
              <span className="font-semibold text-gray-700">Total</span>
              <div className="flex items-center gap-6">
                <span className="text-gray-500">{totalClients} clientes</span>
                <span className="font-bold text-gray-900">
                  R$ {planDistribution.reduce((a, p) => a + p.revenue, 0).toLocaleString("pt-BR")}/mês
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Atividade recente */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {recentActivity.map((act, i) => (
                <div key={i} className="flex items-start gap-3 px-5 py-3">
                  <act.icon className={`h-4 w-4 mt-0.5 shrink-0 ${act.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 leading-relaxed">{act.text}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { href: "/admin/clientes", label: "Gerenciar Clientes", desc: "Ver todos os 183 clientes ativos", color: "border-blue-200 hover:border-blue-400" },
          { href: "/admin/recuperacao", label: "Recuperação de Churn", desc: "8 clientes em risco identificados", color: "border-red-200 hover:border-red-400" },
          { href: "/admin/pagamentos", label: "Pagamentos em Atraso", desc: "3 cobranças pendentes — R$ 891", color: "border-amber-200 hover:border-amber-400" },
        ].map((link) => (
          <Link key={link.href} href={link.href}
            className={`block rounded-xl border-2 p-5 transition-all ${link.color} bg-white`}>
            <p className="font-semibold text-gray-900">{link.label}</p>
            <p className="text-xs text-gray-500 mt-1">{link.desc}</p>
            <ArrowUpRight className="h-4 w-4 text-gray-400 mt-3" />
          </Link>
        ))}
      </div>
    </div>
  );
}
