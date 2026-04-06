"use client";

import { useState } from "react";
import {
  Plug,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  Zap,
  RefreshCw,
  AlertCircle,
  Webhook,
  Code2,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { mockIntegrations } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/utils";

const integrationMeta: Record<string, {
  color: string;
  bg: string;
  logo: string;
  description: string;
  features: string[];
}> = {
  hotmart: {
    color: "text-orange-600",
    bg: "bg-orange-50",
    logo: "H",
    description: "Rastreie vendas da Hotmart e identifique de qual grupo cada comprador veio.",
    features: ["Confirmação de compra em tempo real", "Correlação comprador ↔ grupo", "Funil de conversão completo", "Webhook de reembolso"],
  },
  kiwify: {
    color: "text-green-600",
    bg: "bg-green-50",
    logo: "K",
    description: "Integre com a Kiwify para rastrear o funil completo do lead ao comprador.",
    features: ["Eventos de compra e chargeback", "UTM tracking por grupo", "Relatórios de conversão", "Webhook personalizado"],
  },
  zapier: {
    color: "text-orange-500",
    bg: "bg-orange-50",
    logo: "Z",
    description: "Conecte o MeteorHub a mais de 6.000 apps via Zapier sem código.",
    features: ["Trigger em novos membros", "Trigger em mensagens enviadas", "Trigger em abertura de carrinho", "Mais de 6.000 apps disponíveis"],
  },
  custom: {
    color: "text-blue-600",
    bg: "bg-blue-50",
    logo: "</>",
    description: "Envie eventos do MeteorHub para qualquer endpoint via webhook HTTP.",
    features: ["Payload JSON customizável", "Autenticação por Bearer token", "Retry automático em falhas", "Logs de entrega"],
  },
};

const webhookPayload = `{
  "event": "member_joined",
  "timestamp": "2026-04-05T20:00:00Z",
  "campaign_id": "camp_abc123",
  "group_id": "grp_xyz789",
  "group_name": "Tráfego Pago 2.0 — VIP #01",
  "smart_link": "tp2-ig",
  "members_count": 847
}`;

export default function IntegrationsPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col">
      <Header
        title="Integrações"
        description="Conecte o MeteorHub com suas plataformas de venda e automação"
      />

      <div className="p-8 space-y-6">
        {/* Status bar */}
        <div className="flex items-center gap-3 rounded-xl bg-green-50 border border-green-200 px-5 py-3.5">
          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800">Hotmart conectada e funcionando</p>
            <p className="text-xs text-green-600">Último evento recebido: 05/04/2026 às 14:22 — purchase.approved</p>
          </div>
        </div>

        {/* Integration cards */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {mockIntegrations.map((integration) => {
            const meta = integrationMeta[integration.type];
            return (
              <Card key={integration.id} className={`border-0 shadow-sm ${integration.isConnected ? "ring-2 ring-green-200" : ""}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${meta.bg} font-bold ${meta.color} text-lg`}>
                        {meta.logo}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base">{integration.name}</CardTitle>
                          {integration.isConnected ? (
                            <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-100 rounded-full px-2 py-0.5">
                              <CheckCircle2 className="h-3 w-3" />
                              Conectado
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                              <XCircle className="h-3 w-3" />
                              Desconectado
                            </span>
                          )}
                        </div>
                        <CardDescription className="mt-0.5">{meta.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Features */}
                  <ul className="grid grid-cols-2 gap-1.5">
                    {meta.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-gray-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* Webhook URL (if connected) */}
                  {integration.isConnected && integration.webhookUrl && (
                    <div className="space-y-1.5">
                      <Label className="text-xs">URL do Webhook</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={integration.webhookUrl}
                          readOnly
                          className="text-xs font-mono bg-gray-50 text-gray-600"
                        />
                        <button
                          onClick={() => handleCopy(integration.webhookUrl!)}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:text-purple-600 transition-colors"
                        >
                          {copied ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {integration.lastEvent && (
                        <p className="text-[11px] text-gray-400">
                          Último evento: {formatDateTime(integration.lastEvent)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action button */}
                  <div className="flex items-center gap-2 pt-1">
                    {integration.isConnected ? (
                      <>
                        <Button size="sm" variant="outline" className="gap-1.5">
                          <RefreshCw className="h-3.5 w-3.5" />
                          Testar webhook
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                          Desconectar
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" className="gap-1.5">
                        <Plug className="h-3.5 w-3.5" />
                        Conectar {integration.name}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* API + Webhook docs */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* API Key */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Code2 className="h-5 w-5 text-purple-600" />
                Chave de API
              </CardTitle>
              <CardDescription>
                Use para autenticar requisições à API pública do MeteorHub
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>API Key</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value="mh_live_sk_a3f8b2c1d4e5f6a7b8c9d0e1f2a3b4c5"
                    readOnly
                    type="password"
                    className="font-mono text-xs bg-gray-50"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleCopy("mh_live_sk_a3f8b2c1d4e5f6a7b8c9d0e1f2a3b4c5")}
                    className="shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerar
                </Button>
                <Button size="sm" variant="ghost" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Documentação da API
                </Button>
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 flex gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Nunca compartilhe sua API key. Em caso de comprometimento, regenere imediatamente.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Webhook payload example */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Webhook className="h-5 w-5 text-purple-600" />
                Exemplo de Payload
              </CardTitle>
              <CardDescription>
                Estrutura do JSON enviado nos eventos de webhook
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="rounded-lg bg-gray-900 text-green-400 p-4 text-xs font-mono overflow-auto max-h-52 leading-relaxed">
                  {webhookPayload}
                </pre>
                <button
                  onClick={() => handleCopy(webhookPayload)}
                  className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-gray-300 hover:bg-white/20 transition-colors"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                Eventos disponíveis: <code className="bg-gray-100 px-1 rounded">member_joined</code>{" "}
                <code className="bg-gray-100 px-1 rounded">member_left</code>{" "}
                <code className="bg-gray-100 px-1 rounded">message_sent</code>{" "}
                <code className="bg-gray-100 px-1 rounded">cart_opened</code>{" "}
                <code className="bg-gray-100 px-1 rounded">purchase_confirmed</code>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
