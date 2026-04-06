"use client";

import { useState } from "react";
import {
  Smartphone,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  Wifi,
  WifiOff,
  Settings,
  Copy,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const mockInstances = [
  { id: "1", name: "Instância Principal", url: "https://uazapi.meteorhub.com", status: "connected", phone: "5511999990001", messagesDay: 4821, uptime: "99.8%", client: "Global" },
  { id: "2", name: "Instância Backup", url: "https://uazapi2.meteorhub.com", status: "connected", phone: "5511999990002", messagesDay: 2340, uptime: "98.5%", client: "Global" },
  { id: "3", name: "Instância Scale/Agency", url: "https://uazapi3.meteorhub.com", status: "disconnected", phone: null, messagesDay: 0, uptime: "—", client: "Scale/Agency" },
];

const mockWebhooks = [
  { event: "member_joined", url: "https://api.meteorhub.com/webhook/member-joined", active: true, lastFired: "Agora há pouco" },
  { event: "message_sent", url: "https://api.meteorhub.com/webhook/message-sent", active: true, lastFired: "5 min atrás" },
  { event: "qrcode_updated", url: "https://api.meteorhub.com/webhook/qrcode", active: true, lastFired: "2h atrás" },
  { event: "connection_update", url: "https://api.meteorhub.com/webhook/connection", active: false, lastFired: "Nunca" },
];

export default function UazAPIPage() {
  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);
  const [globalUrl, setGlobalUrl] = useState("https://uazapi.meteorhub.com");
  const [globalToken, setGlobalToken] = useState("sua-chave-api-uazapi-aqui");

  function copyText(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuração UazAPI</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie instâncias e configurações globais da API do WhatsApp</p>
      </div>

      {/* Status geral */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Instâncias ativas", value: mockInstances.filter(i => i.status === "connected").length, color: "text-green-600" },
          { label: "Instâncias offline", value: mockInstances.filter(i => i.status !== "connected").length, color: "text-red-500" },
          { label: "Msgs hoje (total)", value: mockInstances.reduce((a, i) => a + i.messagesDay, 0).toLocaleString("pt-BR"), color: "text-purple-600" },
          { label: "Uptime médio", value: "99.1%", color: "text-blue-600" },
        ].map((s) => (
          <Card key={s.label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Configuração global */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-gray-500" />
            Configuração Global
          </CardTitle>
          <CardDescription>URL e token padrão para novas instâncias de clientes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>URL base da UazAPI</Label>
              <Input value={globalUrl} onChange={e => setGlobalUrl(e.target.value)} placeholder="https://sua-uazapi.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Token global (admin)</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    type={showToken ? "text" : "password"}
                    value={globalToken}
                    onChange={e => setGlobalToken(e.target.value)}
                    className="pr-9 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  onClick={() => copyText(globalToken)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:text-purple-600 transition-colors"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button className="bg-red-600 hover:bg-red-700">Salvar configuração</Button>
            <Button variant="outline" className="gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" />
              Testar conexão
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instâncias */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Instâncias Gerenciadas</CardTitle>
              <CardDescription>Instâncias UazAPI disponíveis para os clientes</CardDescription>
            </div>
            <Button size="sm" className="gap-1.5 bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4" />
              Nova instância
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {mockInstances.map((inst) => (
              <div key={inst.id} className="flex items-center gap-4 px-6 py-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${inst.status === "connected" ? "bg-green-100" : "bg-red-100"}`}>
                  {inst.status === "connected"
                    ? <Wifi className="h-5 w-5 text-green-600" />
                    : <WifiOff className="h-5 w-5 text-red-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">{inst.name}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${inst.status === "connected" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {inst.status === "connected" ? <CheckCircle2 className="h-2.5 w-2.5" /> : <XCircle className="h-2.5 w-2.5" />}
                      {inst.status === "connected" ? "Conectado" : "Desconectado"}
                    </span>
                    <span className="text-[10px] rounded-full px-2 py-0.5 bg-gray-100 text-gray-600 font-medium">{inst.client}</span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-0.5">{inst.url}</p>
                </div>
                <div className="grid grid-cols-3 gap-8 text-center">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{inst.phone ? `+${inst.phone}` : "—"}</p>
                    <p className="text-[10px] text-gray-400">Número</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{inst.messagesDay.toLocaleString("pt-BR")}</p>
                    <p className="text-[10px] text-gray-400">Msgs hoje</p>
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${inst.uptime === "—" ? "text-gray-400" : "text-green-600"}`}>{inst.uptime}</p>
                    <p className="text-[10px] text-gray-400">Uptime</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button size="sm" variant="outline" className="h-8 gap-1 text-xs">
                    <RefreshCw className="h-3 w-3" />
                    Reconectar
                  </Button>
                  <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>Webhooks Globais</CardTitle>
          <CardDescription>Eventos que a UazAPI envia para o MeteorHub</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockWebhooks.map((wh) => (
              <div key={wh.event} className="flex items-center gap-4 rounded-lg border border-gray-100 p-4">
                <div className={`h-2 w-2 rounded-full shrink-0 ${wh.active ? "bg-green-500" : "bg-gray-300"}`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">{wh.event}</code>
                    {!wh.active && <span className="text-[10px] text-gray-400">Desativado</span>}
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-0.5">{wh.url}</p>
                </div>
                <p className="text-xs text-gray-400 shrink-0">Último: {wh.lastFired}</p>
                <button onClick={() => copyText(wh.url)} className="shrink-0 text-gray-400 hover:text-purple-600 transition-colors">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 flex gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">
              Alterações nos webhooks afetam todas as instâncias imediatamente. Teste antes de salvar em produção.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
