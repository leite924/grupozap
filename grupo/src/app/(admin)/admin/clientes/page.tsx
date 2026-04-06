"use client";

import { useState } from "react";
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  Crown,
  Mail,
  Phone,
  Ban,
  Eye,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const mockClientes = [
  { id: "1", name: "Carlos Silva", email: "carlos@agencia.com", phone: "+55 11 99999-0001", plan: "Scale", status: "active", mrr: 697, groups: 48, campaigns: 6, joinedAt: "2025-12-01", lastLogin: "2026-04-03", churnRisk: "low" },
  { id: "2", name: "Ana Pereira", email: "ana@marketingpro.com", phone: "+55 21 98888-0002", plan: "Pro", status: "active", mrr: 297, groups: 32, campaigns: 3, joinedAt: "2026-01-15", lastLogin: "2026-04-02", churnRisk: "medium" },
  { id: "3", name: "Rafael Torres", email: "rafael@lancamento.com.br", phone: "+55 81 97777-0003", plan: "Pro", status: "active", mrr: 297, groups: 27, campaigns: 4, joinedAt: "2026-02-01", lastLogin: "2026-04-01", churnRisk: "low" },
  { id: "4", name: "Mariana Costa", email: "mariana@influx.com", phone: "+55 31 96666-0004", plan: "Starter", status: "active", mrr: 97, groups: 8, campaigns: 1, joinedAt: "2026-03-10", lastLogin: "2026-03-30", churnRisk: "high" },
  { id: "5", name: "Diego Alves", email: "diego@megalaunch.com", phone: "+55 11 95555-0005", plan: "Agency", status: "active", mrr: 1497, groups: 120, campaigns: 12, joinedAt: "2025-11-01", lastLogin: "2026-04-03", churnRisk: "low" },
  { id: "6", name: "Fernanda Lima", email: "fernanda@cursosdigitais.com", phone: "+55 41 94444-0006", plan: "Pro", status: "overdue", mrr: 297, groups: 15, campaigns: 2, joinedAt: "2026-01-20", lastLogin: "2026-03-20", churnRisk: "high" },
  { id: "7", name: "Bruno Souza", email: "bruno@lançador.com", phone: "+55 85 93333-0007", plan: "Starter", status: "inactive", mrr: 0, groups: 0, campaigns: 0, joinedAt: "2026-02-15", lastLogin: "2026-03-01", churnRisk: "churned" },
  { id: "8", name: "Patrícia Gomes", email: "patricia@expert.com", phone: "+55 51 92222-0008", plan: "Scale", status: "active", mrr: 697, groups: 55, campaigns: 7, joinedAt: "2025-10-01", lastLogin: "2026-04-03", churnRisk: "low" },
  { id: "9", name: "Lucas Ferreira", email: "lucas@perfomance.com", phone: "+55 62 91111-0009", plan: "Pro", status: "trial", mrr: 0, groups: 5, campaigns: 1, joinedAt: "2026-03-28", lastLogin: "2026-04-02", churnRisk: "medium" },
  { id: "10", name: "Camila Rocha", email: "camila@vendas.com.br", phone: "+55 71 90000-0010", plan: "Starter", status: "overdue", mrr: 97, groups: 3, campaigns: 1, joinedAt: "2026-02-01", lastLogin: "2026-03-15", churnRisk: "high" },
];

const planColors: Record<string, string> = {
  Starter: "bg-gray-100 text-gray-700",
  Pro: "bg-purple-100 text-purple-700",
  Scale: "bg-blue-100 text-blue-700",
  Agency: "bg-red-100 text-red-700",
};

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  active: { label: "Ativo", color: "text-green-600 bg-green-100", icon: CheckCircle2 },
  overdue: { label: "Inadimplente", color: "text-amber-600 bg-amber-100", icon: Clock },
  inactive: { label: "Cancelado", color: "text-red-500 bg-red-100", icon: XCircle },
  trial: { label: "Trial", color: "text-blue-600 bg-blue-100", icon: Clock },
};

const churnColors: Record<string, string> = {
  low: "text-green-600",
  medium: "text-amber-500",
  high: "text-red-500",
  churned: "text-gray-400",
};

const churnLabels: Record<string, string> = {
  low: "Baixo",
  medium: "Médio",
  high: "Alto",
  churned: "Churned",
};

export default function ClientesPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPlan, setFilterPlan] = useState("all");

  const filtered = mockClientes.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    const matchPlan = filterPlan === "all" || c.plan === filterPlan;
    return matchSearch && matchStatus && matchPlan;
  });

  const mrrTotal = filtered.reduce((a, c) => a + c.mrr, 0);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-500 mt-1">{mockClientes.length} clientes cadastrados</p>
        </div>
        <Button className="gap-2 bg-red-600 hover:bg-red-700">
          <Users className="h-4 w-4" />
          Convidar cliente
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Ativos", value: mockClientes.filter(c => c.status === "active").length, color: "text-green-600" },
          { label: "Inadimplentes", value: mockClientes.filter(c => c.status === "overdue").length, color: "text-amber-500" },
          { label: "Em Trial", value: mockClientes.filter(c => c.status === "trial").length, color: "text-blue-600" },
          { label: "Cancelados", value: mockClientes.filter(c => c.status === "inactive").length, color: "text-red-500" },
        ].map((s) => (
          <Card key={s.label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nome ou email..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="all">Todos os status</option>
          <option value="active">Ativos</option>
          <option value="overdue">Inadimplentes</option>
          <option value="trial">Trial</option>
          <option value="inactive">Cancelados</option>
        </select>
        <select
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="all">Todos os planos</option>
          <option value="Starter">Starter</option>
          <option value="Pro">Pro</option>
          <option value="Scale">Scale</option>
          <option value="Agency">Agency</option>
        </select>
        <span className="text-sm text-gray-500 ml-auto">
          {filtered.length} clientes · MRR: <strong>R$ {mrrTotal.toLocaleString("pt-BR")}</strong>
        </span>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Plano</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">MRR</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Grupos</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Risco Churn</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Último acesso</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => {
                const st = statusConfig[c.status];
                const StIcon = st.icon;
                return (
                  <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                          {c.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${planColors[c.plan]}`}>
                        {c.plan === "Agency" && <Crown className="h-3 w-3 mr-1" />}
                        {c.plan}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.color}`}>
                        <StIcon className="h-3 w-3" />
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-gray-900">
                      {c.mrr > 0 ? `R$ ${c.mrr.toLocaleString("pt-BR")}` : "—"}
                    </td>
                    <td className="px-4 py-4 text-center text-gray-600">{c.groups}</td>
                    <td className="px-4 py-4 text-center">
                      <span className={`text-xs font-semibold ${churnColors[c.churnRisk]}`}>
                        {churnLabels[c.churnRisk]}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-xs text-gray-500">
                      {new Date(c.lastLogin).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 justify-end">
                        <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Ver detalhes">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors" title="Enviar email">
                          <Mail className="h-3.5 w-3.5" />
                        </button>
                        <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Suspender">
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
