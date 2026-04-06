"use client";

import { useState } from "react";
import {
  HeartPulse,
  AlertTriangle,
  TrendingDown,
  Send,
  MessageSquare,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const clientesRisco = [
  { id: "1", nome: "Fernanda Lima", email: "fernanda@cursosdigitais.com", plano: "Pro", mrr: 297, risco: "critical", motivo: "Pagamento em atraso há 14 dias", diasInativos: 14, acoes: ["email_sent"], ultimoContato: "20/03/2026" },
  { id: "2", nome: "Mariana Costa", email: "mariana@influx.com", plano: "Starter", mrr: 97, risco: "high", motivo: "Sem login há 4 dias + sem grupos criados", diasInativos: 4, acoes: [], ultimoContato: "—" },
  { id: "3", nome: "Camila Rocha", email: "camila@vendas.com.br", plano: "Starter", mrr: 97, risco: "critical", motivo: "Pagamento em atraso há 19 dias", diasInativos: 19, acoes: ["email_sent", "whatsapp_sent"], ultimoContato: "01/04/2026" },
  { id: "4", nome: "Ana Pereira", email: "ana@marketingpro.com", plano: "Pro", mrr: 297, risco: "medium", motivo: "Uso abaixo do esperado — apenas 1 campanha nos últimos 30 dias", diasInativos: 2, acoes: [], ultimoContato: "—" },
  { id: "5", nome: "Lucas Ferreira", email: "lucas@perfomance.com", plano: "Pro", mrr: 0, risco: "high", motivo: "Trial expira em 8 dias — sem campanha ativa", diasInativos: 0, acoes: ["email_sent"], ultimoContato: "02/04/2026" },
  { id: "6", nome: "Rafael Torres", email: "rafael@lancamento.com.br", plano: "Pro", mrr: 297, risco: "medium", motivo: "Grupos acima de 80% da capacidade — pode cancelar por falta de espaço", diasInativos: 1, acoes: [], ultimoContato: "—" },
  { id: "7", nome: "Bruno Souza", email: "bruno@lancador.com", plano: "Starter", mrr: 0, risco: "churned", motivo: "Cancelou há 33 dias", diasInativos: 33, acoes: ["email_sent", "whatsapp_sent", "called"], ultimoContato: "10/03/2026" },
  { id: "8", nome: "Pedro Nunes", email: "pedro@growth.com", plano: "Scale", mrr: 697, risco: "medium", motivo: "Não conectou WhatsApp — funcionalidade principal bloqueada", diasInativos: 7, acoes: [], ultimoContato: "—" },
];

const riscoConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  critical: { label: "Crítico", color: "text-red-700", bg: "bg-red-100", icon: XCircle },
  high: { label: "Alto", color: "text-orange-600", bg: "bg-orange-100", icon: AlertTriangle },
  medium: { label: "Médio", color: "text-amber-600", bg: "bg-amber-100", icon: Clock },
  churned: { label: "Churned", color: "text-gray-500", bg: "bg-gray-100", icon: TrendingDown },
};

const automacoes = [
  { nome: "Trial expirando em 3 dias", gatilho: "Trial < 3 dias + sem compra", acao: "Email + WhatsApp de urgência", status: "active", disparos: 42 },
  { nome: "Sem login há 5 dias", gatilho: "Último login > 5 dias", acao: "Email de re-engajamento", status: "active", disparos: 128 },
  { nome: "Pagamento em atraso D+3", gatilho: "Vencimento + 3 dias sem pagar", acao: "Email + WhatsApp de cobrança", status: "active", disparos: 17 },
  { nome: "Pagamento em atraso D+7", gatilho: "Vencimento + 7 dias sem pagar", acao: "Ligação manual + desconto", status: "active", disparos: 6 },
  { nome: "Reativação 30 dias pós-churn", gatilho: "Cancelamento há 30 dias", acao: "Oferta 30% por 3 meses", status: "paused", disparos: 3 },
  { nome: "Upsell uso > 80%", gatilho: "Uso de grupos > 80% do plano", acao: "Email de upgrade", status: "active", disparos: 34 },
];

export default function RecuperacaoPage() {
  const [enviando, setEnviando] = useState<string | null>(null);
  const [enviados, setEnviados] = useState<Set<string>>(new Set());

  async function handleAcao(id: string, tipo: string) {
    setEnviando(`${id}-${tipo}`);
    await new Promise(r => setTimeout(r, 1200));
    setEnviados(prev => new Set([...prev, `${id}-${tipo}`]));
    setEnviando(null);
  }

  const mrr_em_risco = clientesRisco
    .filter(c => c.risco !== "churned")
    .reduce((a, c) => a + c.mrr, 0);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Recuperação de Clientes</h1>
        <p className="text-sm text-gray-500 mt-1">Monitore e recupere clientes em risco de churn</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Clientes em risco", value: clientesRisco.filter(c => c.risco !== "churned").length, color: "text-red-500", icon: AlertTriangle, bg: "bg-red-50" },
          { label: "MRR em risco", value: `R$ ${mrr_em_risco.toLocaleString("pt-BR")}`, color: "text-orange-600", icon: TrendingDown, bg: "bg-orange-50" },
          { label: "Churned este mês", value: clientesRisco.filter(c => c.risco === "churned").length, color: "text-gray-500", icon: XCircle, bg: "bg-gray-100" },
          { label: "Automações ativas", value: automacoes.filter(a => a.status === "active").length, color: "text-green-600", icon: Zap, bg: "bg-green-50" },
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

      {/* Clientes em risco */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Clientes em Risco</CardTitle>
              <CardDescription>Ação manual recomendada nestas contas</CardDescription>
            </div>
            <Button size="sm" className="bg-red-600 hover:bg-red-700 gap-1.5">
              <Send className="h-3.5 w-3.5" />
              Disparar campanha para todos
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {clientesRisco.map((c) => {
              const risco = riscoConfig[c.risco];
              const RiscoIcon = risco.icon;
              return (
                <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  {/* Avatar */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                    {c.nome.split(" ").map(n => n[0]).slice(0, 2).join("")}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-gray-900">{c.nome}</p>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${risco.bg} ${risco.color}`}>
                        <RiscoIcon className="h-2.5 w-2.5" />
                        {risco.label}
                      </span>
                      <span className="text-[10px] bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 font-medium">{c.plano}</span>
                    </div>
                    <p className="text-xs text-gray-500">{c.motivo}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {c.mrr > 0 ? `MRR: R$ ${c.mrr}/mês` : "Trial"} · Último contato: {c.ultimoContato}
                    </p>
                  </div>

                  {/* Ações realizadas */}
                  <div className="flex items-center gap-1">
                    {c.acoes.includes("email_sent") && (
                      <span title="Email enviado" className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        <Mail className="h-3 w-3" />
                      </span>
                    )}
                    {c.acoes.includes("whatsapp_sent") && (
                      <span title="WhatsApp enviado" className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                        <MessageSquare className="h-3 w-3" />
                      </span>
                    )}
                    {c.acoes.includes("called") && (
                      <span title="Ligação realizada" className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                        <Phone className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  {/* Botões de ação */}
                  {c.risco !== "churned" && (
                    <div className="flex items-center gap-1.5 ml-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1 text-xs"
                        disabled={enviando === `${c.id}-email` || enviados.has(`${c.id}-email`)}
                        onClick={() => handleAcao(c.id, "email")}
                      >
                        {enviados.has(`${c.id}-email`) ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <Mail className="h-3 w-3" />
                        )}
                        Email
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1 text-xs"
                        disabled={enviando === `${c.id}-wpp` || enviados.has(`${c.id}-wpp`)}
                        onClick={() => handleAcao(c.id, "wpp")}
                      >
                        {enviados.has(`${c.id}-wpp`) ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <MessageSquare className="h-3 w-3" />
                        )}
                        WhatsApp
                      </Button>
                    </div>
                  )}
                  {c.risco === "churned" && (
                    <Button size="sm" className="h-8 text-xs bg-green-600 hover:bg-green-700 gap-1">
                      <ArrowRight className="h-3 w-3" />
                      Oferta
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Automações */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-600" />
            Automações de Recuperação
          </CardTitle>
          <CardDescription>Sequências automáticas para cada estágio do churn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {automacoes.map((auto, i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl border border-gray-100 p-4 hover:border-purple-200 transition-colors">
                <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${auto.status === "active" ? "bg-green-500" : "bg-gray-300"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{auto.nome}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    <span className="font-medium text-gray-600">Gatilho:</span> {auto.gatilho}
                    <span className="mx-2">·</span>
                    <span className="font-medium text-gray-600">Ação:</span> {auto.acao}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-gray-900">{auto.disparos}</p>
                  <p className="text-[10px] text-gray-400">disparos</p>
                </div>
                <span className={`shrink-0 text-xs font-semibold rounded-full px-2.5 py-0.5 ${auto.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {auto.status === "active" ? "Ativa" : "Pausada"}
                </span>
                <button className="shrink-0 text-xs text-purple-600 hover:underline font-medium">
                  {auto.status === "active" ? "Pausar" : "Ativar"}
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
