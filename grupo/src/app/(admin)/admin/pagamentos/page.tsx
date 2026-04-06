"use client";

import { useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Send,
  RefreshCw,
  DollarSign,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const pagamentos = [
  { id: "1", cliente: "Diego Alves", plano: "Agency", valor: 1497, status: "paid", metodo: "Cartão •••• 4242", data: "03/04/2026", vencimento: "03/04/2026" },
  { id: "2", cliente: "Patrícia Gomes", plano: "Scale", valor: 697, status: "paid", metodo: "Cartão •••• 1234", data: "01/04/2026", vencimento: "01/04/2026" },
  { id: "3", cliente: "Carlos Silva", plano: "Scale", valor: 697, status: "paid", metodo: "Pix", data: "01/04/2026", vencimento: "01/04/2026" },
  { id: "4", cliente: "Fernanda Lima", plano: "Pro", valor: 297, status: "overdue", metodo: "Cartão •••• 5678", data: "—", vencimento: "20/03/2026" },
  { id: "5", cliente: "Ana Pereira", plano: "Pro", valor: 297, status: "paid", metodo: "Boleto", data: "15/03/2026", vencimento: "15/03/2026" },
  { id: "6", cliente: "Camila Rocha", plano: "Starter", valor: 97, status: "overdue", metodo: "Cartão •••• 9999", data: "—", vencimento: "01/03/2026" },
  { id: "7", cliente: "Rafael Torres", plano: "Pro", valor: 297, status: "paid", metodo: "Cartão •••• 7777", data: "01/03/2026", vencimento: "01/03/2026" },
  { id: "8", cliente: "Mariana Costa", plano: "Starter", valor: 97, status: "pending", metodo: "Pix", data: "—", vencimento: "10/04/2026" },
  { id: "9", cliente: "Lucas Ferreira", plano: "Pro", valor: 0, status: "trial", metodo: "—", data: "—", vencimento: "11/04/2026" },
  { id: "10", cliente: "Bruno Souza", plano: "Starter", valor: 97, status: "refunded", metodo: "Cartão •••• 3333", data: "15/03/2026", vencimento: "01/03/2026" },
];

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  paid: { label: "Pago", color: "text-green-700 bg-green-100", icon: CheckCircle2 },
  overdue: { label: "Inadimplente", color: "text-red-600 bg-red-100", icon: XCircle },
  pending: { label: "Pendente", color: "text-amber-600 bg-amber-100", icon: Clock },
  trial: { label: "Trial", color: "text-blue-600 bg-blue-100", icon: Clock },
  refunded: { label: "Reembolsado", color: "text-gray-600 bg-gray-100", icon: RefreshCw },
};

export default function PagamentosPage() {
  const [filter, setFilter] = useState("all");

  const filtered = pagamentos.filter(p => filter === "all" || p.status === filter);
  const receita = pagamentos.filter(p => p.status === "paid").reduce((a, p) => a + p.valor, 0);
  const inadimplente = pagamentos.filter(p => p.status === "overdue").reduce((a, p) => a + p.valor, 0);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pagamentos</h1>
        <p className="text-sm text-gray-500 mt-1">Histórico de cobranças e situação financeira</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Receita este mês", value: `R$ ${receita.toLocaleString("pt-BR")}`, color: "text-green-600", icon: CheckCircle2, bg: "bg-green-50" },
          { label: "Inadimplência", value: `R$ ${inadimplente.toLocaleString("pt-BR")}`, color: "text-red-500", icon: XCircle, bg: "bg-red-50" },
          { label: "Cobranças pendentes", value: pagamentos.filter(p => p.status === "pending").length.toString(), color: "text-amber-500", icon: Clock, bg: "bg-amber-50" },
          { label: "Reembolsos", value: pagamentos.filter(p => p.status === "refunded").length.toString(), color: "text-gray-600", icon: RefreshCw, bg: "bg-gray-100" },
        ].map((k) => (
          <Card key={k.label} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium">{k.label}</p>
                  <p className={`text-2xl font-bold mt-2 ${k.color}`}>{k.value}</p>
                </div>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${k.bg}`}>
                  <k.icon className={`h-4 w-4 ${k.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerta inadimplência */}
      {pagamentos.some(p => p.status === "overdue") && (
        <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-5 py-4">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">
              {pagamentos.filter(p => p.status === "overdue").length} clientes inadimplentes — R$ {inadimplente.toLocaleString("pt-BR")} em risco
            </p>
            <p className="text-xs text-red-600 mt-0.5">Acesso ao painel será suspenso automaticamente após 7 dias de atraso.</p>
          </div>
          <Button size="sm" className="bg-red-600 hover:bg-red-700 gap-1.5 shrink-0">
            <Send className="h-3.5 w-3.5" />
            Cobrar todos
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="flex rounded-lg border border-gray-200 overflow-hidden w-fit">
        {[
          { key: "all", label: "Todos" },
          { key: "paid", label: "Pagos" },
          { key: "overdue", label: "Inadimplentes" },
          { key: "pending", label: "Pendentes" },
          { key: "trial", label: "Trial" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              filter === tab.key ? "bg-red-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Plano</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Valor</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Método</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Vencimento</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Pagamento</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => {
                const st = statusConfig[p.status];
                const StIcon = st.icon;
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">{p.cliente}</td>
                    <td className="px-4 py-3 text-center text-gray-600">{p.plano}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      {p.valor > 0 ? `R$ ${p.valor.toLocaleString("pt-BR")}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.color}`}>
                        <StIcon className="h-3 w-3" />
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.metodo}</td>
                    <td className="px-4 py-3 text-center text-gray-600">{p.vencimento}</td>
                    <td className="px-4 py-3 text-center text-gray-600">{p.data}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        {p.status === "overdue" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50">
                            <Send className="h-3 w-3" />
                            Cobrar
                          </Button>
                        )}
                        {p.status === "paid" && (
                          <button className="text-xs text-purple-600 hover:underline">PDF</button>
                        )}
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
