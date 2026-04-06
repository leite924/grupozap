"use client";

import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockAnalytics, mockCampaigns, mockGroups } from "@/lib/mock-data";
import { formatCurrency, formatNumber, getHealthColor } from "@/lib/utils";

const COLORS = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const funnelData = [
  { stage: "Leads Captados", value: 52000, pct: 100 },
  { stage: "Entraram nos Grupos", value: 38750, pct: 74.5 },
  { stage: "Permaneceram", value: 31200, pct: 60.0 },
  { stage: "Clicaram no Link", value: 12400, pct: 23.8 },
  { stage: "Compraram", value: 387, pct: 0.7 },
];

const tagData = [
  { name: "Tráfego Pago", value: 58 },
  { name: "Email List", value: 22 },
  { name: "Orgânico", value: 12 },
  { name: "Outros", value: 8 },
];

const periods = ["7 dias", "14 dias", "30 dias", "Campanha completa"];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("7 dias");
  const [selectedCampaign, setSelectedCampaign] = useState("1");

  const totalJoins = mockAnalytics.reduce((a, d) => a + d.joins, 0);
  const totalExits = mockAnalytics.reduce((a, d) => a + d.exits, 0);
  const peakDay = [...mockAnalytics].sort((a, b) => b.joins - a.joins)[0];
  const netGrowth = totalJoins - totalExits;
  const churnRate = ((totalExits / totalJoins) * 100).toFixed(1);

  return (
    <div className="flex flex-col">
      <Header title="Analytics" description="Métricas detalhadas das suas campanhas" />

      <div className="p-8 space-y-6">
        {/* Filters */}
        <div className="flex items-center gap-4">
          <select
            value={selectedCampaign}
            onChange={(e) => setSelectedCampaign(e.target.value)}
            className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 min-w-[260px]"
          >
            {mockCampaigns.filter(c => c.status !== "draft").map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            {periods.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  period === p ? "bg-purple-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: "Entradas no período",
              value: formatNumber(totalJoins),
              sub: `Pico: ${peakDay?.joins.toLocaleString("pt-BR")} em 1 dia`,
              icon: TrendingUp,
              color: "text-green-600",
              bg: "bg-green-50",
              up: true,
            },
            {
              label: "Saídas (churn)",
              value: formatNumber(totalExits),
              sub: `Taxa: ${churnRate}% dos entrantes`,
              icon: TrendingDown,
              color: "text-red-500",
              bg: "bg-red-50",
              up: false,
            },
            {
              label: "Crescimento líquido",
              value: `+${formatNumber(netGrowth)}`,
              sub: "Entradas menos saídas",
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
              up: true,
            },
            {
              label: "Conversão final",
              value: "20.5%",
              sub: "vs. média do mercado: 10-30%",
              icon: ShoppingCart,
              color: "text-purple-600",
              bg: "bg-purple-50",
              up: true,
            },
          ].map((kpi) => (
            <Card key={kpi.label} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{kpi.label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{kpi.value}</p>
                    <p className="text-xs text-gray-400 mt-1">{kpi.sub}</p>
                  </div>
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.bg}`}>
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main chart — Members over time */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Evolução de Membros</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={mockAnalytics} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickFormatter={(v) => new Date(v).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={(v) => formatNumber(v)} />
                <Tooltip
                  contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.1)" }}
                  formatter={(value) => [(value as number).toLocaleString("pt-BR"), ""]}
                  labelFormatter={(l) => new Date(l).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" })}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line type="monotone" dataKey="members" name="Total de Membros" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="joins" name="Entradas" stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="exits" name="Saídas" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Row: Funnel + Pie chart */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Funil de conversão */}
          <Card className="border-0 shadow-sm xl:col-span-3">
            <CardHeader>
              <CardTitle>Funil de Conversão</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {funnelData.map((step, i) => (
                <div key={step.stage}>
                  <div className="flex items-center justify-between mb-1.5 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-[10px] font-bold text-purple-700">
                        {i + 1}
                      </span>
                      <span className="font-medium text-gray-700">{step.stage}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-900 font-semibold">{step.value.toLocaleString("pt-BR")}</span>
                      <span className={`text-xs font-semibold ${i === 0 ? "text-gray-500" : step.pct >= 50 ? "text-green-600" : step.pct >= 20 ? "text-orange-500" : "text-red-500"}`}>
                        {step.pct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${step.pct}%`,
                        background: `linear-gradient(90deg, #7c3aed ${100 - i * 15}%, #a855f7)`,
                        opacity: 1 - i * 0.12,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Traffic source pie */}
          <Card className="border-0 shadow-sm xl:col-span-2">
            <CardHeader>
              <CardTitle>Origem dos Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={tagData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {tagData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}%`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {tagData.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-gray-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bar chart — Daily activity */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Atividade Diária — Entradas e Saídas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={mockAnalytics} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickFormatter={(v) => new Date(v).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={(v) => formatNumber(v)} />
                <Tooltip
                  contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.1)" }}
                  formatter={(value) => [(value as number).toLocaleString("pt-BR"), ""]}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="joins" name="Entradas" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="exits" name="Saídas" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Group health table */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Saúde dos Grupos</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Grupo</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Membros</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Entradas</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Saídas</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Retenção</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {mockGroups
                  .sort((a, b) => b.healthScore - a.healthScore)
                  .map((group) => {
                    const retention = group.membersCount > 0
                      ? Math.round(((group.membersCount - group.leftToday) / group.membersCount) * 100)
                      : 100;
                    return (
                      <tr key={group.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3">
                          <p className="font-medium text-gray-900">{group.name}</p>
                          <p className="text-xs text-gray-400">{group.campaignName}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-lg font-bold ${getHealthColor(group.healthScore)}`}>
                            {group.healthScore}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{group.membersCount.toLocaleString("pt-BR")}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="flex items-center justify-center gap-1 text-green-600">
                            <ArrowUpRight className="h-3.5 w-3.5" />
                            {group.joinedToday}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="flex items-center justify-center gap-1 text-red-500">
                            <ArrowDownRight className="h-3.5 w-3.5" />
                            {group.leftToday}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-semibold ${retention >= 95 ? "text-green-600" : retention >= 85 ? "text-yellow-500" : "text-red-500"}`}>
                            {retention}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
