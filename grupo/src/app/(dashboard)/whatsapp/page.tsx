"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Smartphone, Plus, Wifi, WifiOff, QrCode, RefreshCw,
  Trash2, LogOut, CheckCircle2, Clock, AlertCircle, X, Loader2,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type InstanceStatus = "connected" | "disconnected" | "qr_pending";

interface Instance {
  id: string;
  instance_name: string;
  phone: string | null;
  status: InstanceStatus;
  api_url: string;
  created_at: string;
}

const statusConfig: Record<InstanceStatus, { label: string; color: string; icon: React.ElementType }> = {
  connected:    { label: "Conectado",     color: "text-green-600 bg-green-100",  icon: CheckCircle2 },
  disconnected: { label: "Desconectado",  color: "text-gray-500 bg-gray-100",    icon: WifiOff },
  qr_pending:   { label: "Aguardando QR", color: "text-orange-600 bg-orange-100", icon: Clock },
};

export default function WhatsAppPage() {
  const [instances, setInstances] = useState<Instance[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [qrData, setQrData] = useState<{ instanceId: string; base64: string } | null>(null);
  const [pollingId, setPollingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [form, setForm] = useState({
    api_url: "",
    api_token: "",
    instance_name: "",
  });

  const loadInstances = useCallback(async () => {
    const res = await fetch("/api/whatsapp");
    if (res.ok) setInstances(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { loadInstances(); }, [loadInstances]);

  // Polling de status para instância aguardando QR
  useEffect(() => {
    if (!pollingId) return;
    const interval = setInterval(async () => {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", instance_id: pollingId }),
      });
      const data = await res.json();
      const connected = data?.instance?.state === "open";
      if (connected) {
        setPollingId(null);
        setQrData(null);
        loadInstances();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [pollingId, loadInstances]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const res = await fetch("/api/whatsapp", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error ?? "Erro ao criar instância");
      setSaving(false);
      return;
    }
    setShowForm(false);
    setForm({ api_url: "", api_token: "", instance_name: "" });
    setSaving(false);
    await loadInstances();
    // Auto-busca QR
    handleGetQr(data.id);
  };

  const handleGetQr = async (instanceId: string) => {
    setActionLoading(instanceId);
    // Primeiro conecta
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "connect", instance_id: instanceId }),
    });
    // Depois pega QR
    const res = await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "qrcode", instance_id: instanceId }),
    });
    const data = await res.json();
    setActionLoading(null);
    if (data?.base64) {
      setQrData({ instanceId, base64: data.base64 });
      setPollingId(instanceId);
      loadInstances();
    }
  };

  const handleLogout = async (instanceId: string) => {
    setActionLoading(instanceId);
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout", instance_id: instanceId }),
    });
    setActionLoading(null);
    setQrData(null);
    setPollingId(null);
    loadInstances();
  };

  const handleDelete = async (instanceId: string) => {
    if (!confirm("Remover esta instância do painel?")) return;
    await fetch("/api/whatsapp", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: instanceId }),
    });
    setInstances(instances.filter(i => i.id !== instanceId));
    if (qrData?.instanceId === instanceId) setQrData(null);
  };

  const handleRefreshStatus = async (instanceId: string) => {
    setActionLoading(instanceId);
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", instance_id: instanceId }),
    });
    setActionLoading(null);
    loadInstances();
  };

  return (
    <div className="flex flex-col">
      <Header
        title="WhatsApp"
        description="Conecte seus números de WhatsApp via UazAPI"
      />

      <div className="p-8 space-y-6">
        {/* Intro banner */}
        <div className="flex items-start gap-4 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600">
            <Smartphone className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-green-900">Conexão via UazAPI</p>
            <p className="text-sm text-green-700 mt-0.5">
              Conecte quantos números quiser. Cada número vira uma instância independente que pode enviar mensagens para grupos.
              Você precisará de uma instância da UazAPI rodando (local ou em servidor).
            </p>
          </div>
        </div>

        {/* QR Code modal */}
        {qrData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
              <button
                onClick={() => { setQrData(null); setPollingId(null); }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 mx-auto mb-4">
                <QrCode className="h-7 w-7 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Escaneie o QR Code</h2>
              <p className="text-sm text-gray-500 mb-6">
                Abra o WhatsApp no celular → <b>Aparelhos conectados</b> → <b>Conectar aparelho</b>
              </p>
              <div className="rounded-xl border-4 border-green-500 p-2 inline-block mb-4">
                <img
                  src={`data:image/png;base64,${qrData.base64}`}
                  alt="QR Code WhatsApp"
                  className="w-56 h-56 object-contain"
                />
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-orange-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Aguardando conexão...
              </div>
              <p className="text-xs text-gray-400 mt-2">O QR code expira em 60 segundos</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4 w-full"
                onClick={() => handleGetQr(qrData.instanceId)}
              >
                <RefreshCw className="h-3.5 w-3.5 mr-2" />
                Gerar novo QR
              </Button>
            </div>
          </div>
        )}

        {/* Add instance form */}
        {showForm && (
          <Card className="border-0 shadow-sm border-l-4 border-l-green-500">
            <CardHeader>
              <CardTitle className="text-base">Nova Instância UazAPI</CardTitle>
              <CardDescription>
                Informe os dados da sua instância UazAPI para conectar um número de WhatsApp
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                {formError && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>URL da UazAPI *</Label>
                    <Input
                      placeholder="http://seu-servidor:8083"
                      value={form.api_url}
                      onChange={e => setForm({ ...form, api_url: e.target.value })}
                      required
                    />
                    <p className="text-xs text-gray-400">Ex: http://localhost:8083 ou https://api.seudominio.com</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>API Token / Global API Key *</Label>
                    <Input
                      type="password"
                      placeholder="Sua chave de API"
                      value={form.api_token}
                      onChange={e => setForm({ ...form, api_token: e.target.value })}
                      required
                    />
                    <p className="text-xs text-gray-400">Encontre no arquivo .env da UazAPI</p>
                  </div>
                </div>

                <div className="space-y-1.5 max-w-xs">
                  <Label>Nome da Instância *</Label>
                  <Input
                    placeholder="Ex: numero-principal"
                    value={form.instance_name}
                    onChange={e => setForm({ ...form, instance_name: e.target.value.replace(/\s+/g, "-").toLowerCase() })}
                    required
                  />
                  <p className="text-xs text-gray-400">Sem espaços. Ex: lancamento-abril, numero-backup</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={saving} className="gap-2">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Smartphone className="h-4 w-4" />}
                    {saving ? "Criando..." : "Criar e Conectar"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { setShowForm(false); setFormError(""); }}>
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Instances list */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Instâncias Conectadas</CardTitle>
                <CardDescription className="mt-0.5">
                  {instances.length === 0 ? "Nenhum número adicionado ainda" : `${instances.filter(i => i.status === "connected").length} de ${instances.length} conectado(s)`}
                </CardDescription>
              </div>
              <Button size="sm" onClick={() => setShowForm(!showForm)} className="gap-1.5">
                <Plus className="h-4 w-4" />
                Adicionar Número
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-12 flex items-center justify-center gap-2 text-gray-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                Carregando instâncias...
              </div>
            ) : instances.length === 0 ? (
              <div className="py-16 flex flex-col items-center gap-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <Smartphone className="h-8 w-8 text-gray-300" />
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Nenhum número conectado</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Adicione uma instância UazAPI para conectar seu WhatsApp
                  </p>
                </div>
                <Button onClick={() => setShowForm(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Adicionar Número
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {instances.map(instance => {
                  const cfg = statusConfig[instance.status];
                  const StatusIcon = cfg.icon;
                  const isLoading = actionLoading === instance.id;

                  return (
                    <div key={instance.id} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                      {/* Status indicator */}
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${instance.status === "connected" ? "bg-green-100" : "bg-gray-100"}`}>
                        {instance.status === "connected"
                          ? <Wifi className="h-6 w-6 text-green-600" />
                          : <WifiOff className="h-6 w-6 text-gray-400" />
                        }
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-semibold text-gray-900">{instance.instance_name}</p>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${cfg.color}`}>
                            <StatusIcon className="h-2.5 w-2.5" />
                            {cfg.label}
                          </span>
                        </div>
                        {instance.phone && (
                          <p className="text-sm text-gray-500">+{instance.phone}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5 font-mono truncate">{instance.api_url}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {instance.status === "disconnected" && (
                          <Button
                            size="sm"
                            className="gap-1.5 bg-green-600 hover:bg-green-700"
                            onClick={() => handleGetQr(instance.id)}
                            disabled={isLoading}
                          >
                            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <QrCode className="h-3.5 w-3.5" />}
                            Conectar
                          </Button>
                        )}

                        {instance.status === "qr_pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            onClick={() => handleGetQr(instance.id)}
                            disabled={isLoading}
                          >
                            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                            Novo QR
                          </Button>
                        )}

                        {instance.status === "connected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200"
                            onClick={() => handleLogout(instance.id)}
                            disabled={isLoading}
                          >
                            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
                            Desconectar
                          </Button>
                        )}

                        <button
                          onClick={() => handleRefreshStatus(instance.id)}
                          disabled={isLoading}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-purple-600 hover:border-purple-300 transition-colors disabled:opacity-40"
                          title="Atualizar status"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                        </button>

                        <button
                          onClick={() => handleDelete(instance.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors"
                          title="Remover instância"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Help card */}
        <Card className="border-0 shadow-sm bg-gray-50">
          <CardContent className="p-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Como instalar a UazAPI</p>
            <ol className="space-y-2 text-sm text-gray-500 list-decimal list-inside">
              <li>Instale o Docker no seu servidor (VPS ou local)</li>
              <li>Execute: <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">docker run -d -p 8083:8083 davidsongomes/uazapi</code></li>
              <li>Acesse <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">http://seu-servidor:8083</code> para confirmar que está rodando</li>
              <li>O token padrão fica no arquivo <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">.env</code> como <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs font-mono">GLOBAL_API_TOKEN</code></li>
              <li>Cole a URL e o token no formulário acima e clique em <b>Criar e Conectar</b></li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
