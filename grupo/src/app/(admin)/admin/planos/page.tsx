import {
  BadgeDollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Crown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const planos = [
  { id: "starter", name: "Starter", price: 97, clientes: 72, mrr: 6984, churn: 3.2, color: "bg-gray-400", ring: "ring-gray-300" },
  { id: "pro", name: "Pro", price: 297, clientes: 89, mrr: 26433, churn: 4.5, color: "bg-purple-500", ring: "ring-purple-300" },
  { id: "scale", name: "Scale", price: 697, clientes: 18, mrr: 12546, churn: 2.1, color: "bg-blue-500", ring: "ring-blue-300" },
  { id: "agency", name: "Agency", price: 1497, clientes: 4, mrr: 5988, churn: 0, color: "bg-red-500", ring: "ring-red-300" },
];

const movimentos = [
  { date: "03/04/2026", cliente: "Carlos Silva", acao: "Upgrade", de: "Pro", para: "Scale", valor: "+R$ 400/mês", tipo: "upgrade" },
  { date: "02/04/2026", cliente: "Ana Pereira", acao: "Cancelamento", de: "Pro", para: "—", valor: "-R$ 297/mês", tipo: "cancel" },
  { date: "01/04/2026", cliente: "Mariana Costa", acao: "Nova assinatura", de: "—", para: "Starter", valor: "+R$ 97/mês", tipo: "new" },
  { date: "01/04/2026", cliente: "Diego Alves", acao: "Nova assinatura", de: "—", para: "Agency", valor: "+R$ 1.497/mês", tipo: "new" },
  { date: "31/03/2026", cliente: "Bruno Souza", acao: "Cancelamento", de: "Starter", para: "—", valor: "-R$ 97/mês", tipo: "cancel" },
  { date: "30/03/2026", cliente: "Patrícia Gomes", acao: "Renovação", de: "Scale", para: "Scale", valor: "R$ 697/mês", tipo: "renew" },
  { date: "28/03/2026", cliente: "Lucas Ferreira", acao: "Trial iniciado", de: "—", para: "Pro", valor: "Trial 14 dias", tipo: "trial" },
];

const tipoConfig: Record<string, { color: string; icon: React.ElementType }> = {
  upgrade: { color: "text-blue-600 bg-blue-50", icon: ArrowUpRight },
  cancel: { color: "text-red-500 bg-red-50", icon: ArrowDownRight },
  new: { color: "text-green-600 bg-green-50", icon: TrendingUp },
  renew: { color: "text-purple-600 bg-purple-50", icon: BadgeDollarSign },
  trial: { color: "text-amber-600 bg-amber-50", icon: Users },
};

const totalMrr = planos.reduce((a, p) => a + p.mrr, 0);
const totalClientes = planos.reduce((a, p) => a + p.clientes, 0);

export default function PlanosPage() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Planos & MRR</h1>
        <p className="text-sm text-gray-500 mt-1">Receita recorrente e distribuição de assinaturas</p>
      </div>

      {/* MRR cards */}
      <div className="grid grid-cols-3 gap-5">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-gray-500">MRR Total</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">R$ {totalMrr.toLocaleString("pt-BR")}</p>
            <p className="text-xs text-green-600 font-medium mt-1">+12% vs mês anterior</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-gray-500">ARR Projetado</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">R$ {(totalMrr * 12).toLocaleString("pt-BR")}</p>
            <p className="text-xs text-gray-400 mt-1">Com base no MRR atual</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-gray-500">ARPU (ticket médio)</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">R$ {Math.round(totalMrr / totalClientes).toLocaleString("pt-BR")}</p>
            <p className="text-xs text-gray-400 mt-1">Por cliente/mês</p>
          </CardContent>
        </Card>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        {planos.map((plan) => (
          <Card key={plan.id} className={`border-0 shadow-sm ring-2 ${plan.ring}`}>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-3 w-3 rounded-full ${plan.color}`} />
                  <span className="font-bold text-gray-900">{plan.name}</span>
                  {plan.id === "agency" && <Crown className="h-3.5 w-3.5 text-red-500" />}
                </div>
                <span className="text-sm font-semibold text-gray-600">R$ {plan.price}/mês</span>
              </div>

              <div>
                <p className="text-3xl font-bold text-gray-900">{plan.clientes}</p>
                <p className="text-xs text-gray-500">clientes ativos</p>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">MRR</span>
                  <span className="font-semibold text-gray-900">R$ {plan.mrr.toLocaleString("pt-BR")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Churn</span>
                  <span className={`font-semibold ${plan.churn > 4 ? "text-red-500" : plan.churn > 2 ? "text-amber-500" : "text-green-600"}`}>
                    {plan.churn}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Movimentos */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>Movimentos Recentes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Data</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ação</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">De</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Para</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Impacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movimentos.map((m, i) => {
                const cfg = tipoConfig[m.tipo];
                const Icon = cfg.icon;
                return (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="px-6 py-3 text-gray-500">{m.date}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{m.cliente}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.color}`}>
                        <Icon className="h-3 w-3" />
                        {m.acao}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-500">{m.de}</td>
                    <td className="px-4 py-3 text-center text-gray-700 font-medium">{m.para}</td>
                    <td className={`px-6 py-3 text-right font-semibold ${m.tipo === "cancel" ? "text-red-500" : m.tipo === "new" || m.tipo === "upgrade" ? "text-green-600" : "text-gray-700"}`}>
                      {m.valor}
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
