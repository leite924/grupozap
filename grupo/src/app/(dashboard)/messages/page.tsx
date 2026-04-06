"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Trash2,
  Calendar,
  Users,
  Loader2,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { scheduleMessage, deleteMessage } from "@/app/actions/messages";

const templates = [
  { label: "Boas-vindas", content: "🚀 Bem-vindo ao grupo VIP! Aqui você vai descobrir [PRODUTO]. Fique atento — grandes revelações vêm aí.\n\n📌 Regras: apenas admins postam. Dúvidas? Mande mensagem no privado." },
  { label: "Aquecimento Dia 2", content: "📊 Você sabia que [PROBLEMA DO NICHO]? Amanhã vou revelar o método que uso para [RESULTADO]. Prepare o papel e caneta! 🔥" },
  { label: "Antecipação da Oferta", content: "🔥 ATENÇÃO — Amanhã às [HORÁRIO] vou abrir o acesso ao [PRODUTO] APENAS para quem está nesse grupo. Condições especiais e bônus exclusivos que NUNCA serão repetidos. Se prepare!" },
  { label: "Abertura do Carrinho", content: "🛒 ABERTO! O carrinho está aberto AGORA. Acesse o link abaixo e garanta sua vaga com o bônus exclusivo:\n\n👉 [LINK DE COMPRA]\n\nA oferta fecha em 24 horas. Você merece esse resultado!" },
  { label: "Urgência — 6 horas", content: "⚡ Faltam apenas 6 HORAS para o carrinho fechar! Já são [NÚMERO] alunos dentro. Não deixe para depois — depois não existe.\n\n👉 [LINK DE COMPRA]" },
  { label: "Última hora", content: "🔴 ÚLTIMA HORA! Faltam 60 minutos. Após isso o grupo será ENCERRADO e o desconto nunca mais volta.\n\n👉 [LINK DE COMPRA]" },
];

const statusIconMap: Record<string, React.ReactNode> = {
  sent: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  scheduled: <Clock className="h-4 w-4 text-purple-500" />,
  failed: <XCircle className="h-4 w-4 text-red-500" />,
};

function getStatusColor(status: string) {
  if (status === "sent") return "bg-green-100 text-green-700";
  if (status === "scheduled") return "bg-purple-100 text-purple-700";
  if (status === "failed") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-600";
}

function getStatusLabel(status: string) {
  if (status === "sent") return "Enviada";
  if (status === "scheduled") return "Agendada";
  if (status === "failed") return "Falhou";
  return status;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "scheduled" | "sent">("all");
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: ws } = await supabase.from("workspaces").select("id").eq("owner_id", user.id).single() as any;
    if (!ws) return;

    const [msgsRes, campsRes] = await Promise.all([
      supabase.from("scheduled_messages").select("*, campaigns(name)").eq("campaign_id", supabase.from("campaigns").select("id").eq("workspace_id", ws.id) as any).order("scheduled_at", { ascending: true }),
      supabase.from("campaigns").select("id, name, status").eq("workspace_id", ws.id).neq("status", "closed").order("created_at", { ascending: false }),
    ]);

    // Load messages scoped to workspace via campaigns
    const { data: camps } = await supabase.from("campaigns").select("id").eq("workspace_id", ws.id) as any;
    const campIds = (camps ?? []).map((c: any) => c.id);

    let msgsData: any[] = [];
    if (campIds.length > 0) {
      const { data } = await supabase
        .from("scheduled_messages")
        .select("*, campaigns(name)")
        .in("campaign_id", campIds)
        .order("scheduled_at", { ascending: true }) as any;
      msgsData = data ?? [];
    }

    setMessages(msgsData);
    setCampaigns((campsRes.data as any[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = messages.filter((m) => {
    if (activeTab === "scheduled") return m.status === "scheduled";
    if (activeTab === "sent") return m.status === "sent";
    return true;
  });

  async function handleSchedule(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("content", content);
    await scheduleMessage(data);
    form.reset();
    setContent("");
    setSelectedTemplate(null);
    setShowForm(false);
    setSaving(false);
    loadData();
  }

  async function handleDelete(id: string) {
    await deleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  const charCount = content.length;

  return (
    <div className="flex flex-col">
      <Header title="Mensagens" description="Agende e envie mensagens em massa para todos os grupos" />

      <div className="p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total de mensagens", value: messages.length },
            { label: "Agendadas", value: messages.filter(m => m.status === "scheduled").length },
            { label: "Enviadas", value: messages.filter(m => m.status === "sent").length },
            { label: "Com falha", value: messages.filter(m => m.status === "failed").length },
          ].map((s) => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-2xl font-bold text-gray-900">{loading ? "—" : s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Agendar Nova Mensagem
        </Button>

        {showForm && (
          <Card className="border-0 shadow-sm border-l-4 border-l-purple-600">
            <CardHeader>
              <CardTitle>Nova Mensagem Agendada</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSchedule} className="space-y-6">
                <div>
                  <Label className="mb-2 block">Templates do Lançamento</Label>
                  <div className="flex flex-wrap gap-2">
                    {templates.map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => { setContent(t.content); setSelectedTemplate(t.label); }}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                          selectedTemplate === t.label
                            ? "border-purple-500 bg-purple-50 text-purple-700"
                            : "border-gray-200 text-gray-600 hover:border-purple-300 hover:bg-purple-50"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Campanha</Label>
                    <select name="campaign_id" required className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="">Selecione uma campanha</option>
                      {campaigns.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Grupos destinatários</Label>
                    <select name="target_groups" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="all">Todos os grupos da campanha</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Data e hora de envio</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input name="scheduled_at" type="datetime-local" className="pl-9" required />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Conteúdo da mensagem</Label>
                    <span className={`text-xs ${charCount > 1000 ? "text-red-500" : "text-gray-400"}`}>
                      {charCount} caracteres
                    </span>
                  </div>
                  <Textarea
                    placeholder="Digite a mensagem..."
                    className="min-h-[140px] resize-none"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>Variáveis:</span>
                    {["{{produto}}", "{{data}}", "{{link}}"].map((v) => (
                      <button key={v} type="button" onClick={() => setContent(c => c + v)}
                        className="font-mono bg-gray-100 hover:bg-purple-50 hover:text-purple-600 px-1.5 py-0.5 rounded text-xs transition-colors">
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Button type="submit" disabled={saving} className="gap-2">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />}
                    Agendar Mensagem
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Histórico de Mensagens</CardTitle>
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                {(["all", "scheduled", "sent"] as const).map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                      activeTab === tab ? "bg-purple-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}>
                    {tab === "all" ? "Todas" : tab === "scheduled" ? "Agendadas" : "Enviadas"}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-gray-400">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Carregando mensagens...
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <MessageSquare className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm">Nenhuma mensagem encontrada</p>
                <p className="text-xs mt-1">Agende sua primeira mensagem acima</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filtered.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-4 px-6 py-5 hover:bg-gray-50/50 transition-colors">
                    <div className="mt-0.5 shrink-0">{statusIconMap[msg.status]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(msg.status)}`}>
                          {getStatusLabel(msg.status)}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-gray-400">
                          <Clock className="h-3 w-3" />
                          {new Date(msg.scheduled_at).toLocaleString("pt-BR")}
                        </span>
                        {msg.campaigns?.name && (
                          <span className="flex items-center gap-1.5 text-xs text-gray-400">
                            <Users className="h-3 w-3" />
                            {msg.campaigns.name}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-3 whitespace-pre-line">{msg.content}</p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1">
                      {msg.status === "scheduled" && (
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                          onClick={() => handleDelete(msg.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
