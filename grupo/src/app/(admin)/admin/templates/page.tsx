"use client";

import { useState } from "react";
import {
  Mail,
  Smartphone,
  Plus,
  Edit3,
  Trash2,
  Copy,
  CheckCircle2,
  Eye,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const emailTemplates = [
  {
    id: "e1", categoria: "Onboarding", nome: "Boas-vindas ao MeteorHub",
    assunto: "🚀 Sua conta MeteorHub está pronta!",
    corpo: `Olá {{nome}},

Seja bem-vindo ao MeteorHub! Sua conta está ativa e pronta para você iniciar seu primeiro lançamento meteórico.

👉 Acesse seu painel: https://app.meteorhub.com

O que fazer agora:
1. Conecte seu WhatsApp via QR Code
2. Crie sua primeira campanha
3. Adicione seus grupos

Qualquer dúvida, nossa equipe está disponível no suporte.

Bons lançamentos!
Equipe MeteorHub`,
    variaveis: ["{{nome}}", "{{email}}", "{{plano}}"],
  },
  {
    id: "e2", categoria: "Cobrança", nome: "Lembrete de Vencimento",
    assunto: "⚠️ Seu plano MeteorHub vence em 3 dias",
    corpo: `Olá {{nome}},

Seu plano {{plano}} vence em {{dias_restantes}} dias ({{data_vencimento}}).

Para evitar a interrupção do serviço, renove agora:
👉 https://app.meteorhub.com/configuracoes/faturamento

Valor: R$ {{valor}}/mês

Qualquer problema com o pagamento, entre em contato conosco.

Equipe MeteorHub`,
    variaveis: ["{{nome}}", "{{plano}}", "{{dias_restantes}}", "{{data_vencimento}}", "{{valor}}"],
  },
  {
    id: "e3", categoria: "Cobrança", nome: "Pagamento em Atraso",
    assunto: "🔴 Ação necessária: pagamento em atraso",
    corpo: `Olá {{nome}},

Identificamos que o pagamento do seu plano {{plano}} está em atraso desde {{data_vencimento}}.

Seu acesso ao painel será suspenso em {{dias_ate_suspensao}} dias caso não seja regularizado.

👉 Regularize agora: https://app.meteorhub.com/configuracoes/faturamento

Se já pagou, ignore este e-mail.

Equipe MeteorHub`,
    variaveis: ["{{nome}}", "{{plano}}", "{{data_vencimento}}", "{{dias_ate_suspensao}}"],
  },
  {
    id: "e4", categoria: "Reativação", nome: "Oferta de Reativação",
    assunto: "🎁 Voltamos! 30% de desconto para você",
    corpo: `Olá {{nome}},

Sentimos sua falta!

Sabemos que você cancelou o MeteorHub, mas queremos te dar uma chance especial:

🎁 30% de desconto no plano {{plano_sugerido}} por 3 meses

Isso significa que você vai pagar apenas R$ {{valor_com_desconto}}/mês pelos primeiros 3 meses.

👉 Reativar com desconto: https://app.meteorhub.com/reativar?code={{codigo_desconto}}

Oferta válida até {{data_expiracao}}.

Equipe MeteorHub`,
    variaveis: ["{{nome}}", "{{plano_sugerido}}", "{{valor_com_desconto}}", "{{codigo_desconto}}", "{{data_expiracao}}"],
  },
  {
    id: "e5", categoria: "Upsell", nome: "Upgrade de Plano",
    assunto: "📈 Você está quase no limite — hora de crescer!",
    corpo: `Olá {{nome}},

Você usou {{uso_percentual}}% do seu plano {{plano_atual}} este mês. Impressionante!

Para continuar crescendo sem limites, considere fazer upgrade para o plano {{plano_sugerido}}:

✅ {{limite_grupos}} grupos simultâneos
✅ {{limite_campanhas}} campanhas ativas
✅ Analytics avançado

👉 Ver opções de upgrade: https://app.meteorhub.com/configuracoes/planos

Equipe MeteorHub`,
    variaveis: ["{{nome}}", "{{uso_percentual}}", "{{plano_atual}}", "{{plano_sugerido}}", "{{limite_grupos}}", "{{limite_campanhas}}"],
  },
];

const whatsappTemplates = [
  {
    id: "w1", categoria: "Onboarding", nome: "Boas-vindas (WhatsApp)",
    corpo: `👋 Olá, {{nome}}!

Aqui é o MeteorHub. Sua conta foi ativada com sucesso!

Para acessar seu painel e iniciar seu primeiro lançamento:
👉 https://app.meteorhub.com

Qualquer dúvida é só responder aqui. 🚀`,
    variaveis: ["{{nome}}"],
  },
  {
    id: "w2", categoria: "Cobrança", nome: "Lembrete de Vencimento (WPP)",
    corpo: `⚠️ *MeteorHub* — Lembrete de pagamento

Olá {{nome}}, seu plano {{plano}} vence em *{{dias_restantes}} dias*.

Para renovar e manter seu acesso:
👉 https://app.meteorhub.com/faturamento

Valor: *R$ {{valor}}/mês*`,
    variaveis: ["{{nome}}", "{{plano}}", "{{dias_restantes}}", "{{valor}}"],
  },
  {
    id: "w3", categoria: "Reativação", nome: "Oferta de Reativação (WPP)",
    corpo: `🎁 Olá {{nome}}, sentimos sua falta!

Temos uma oferta especial para você voltar ao MeteorHub:

*30% de desconto* por 3 meses no plano {{plano_sugerido}}

De R$ {{valor_original}} por apenas *R$ {{valor_com_desconto}}/mês*

👉 Reativar agora: {{link_reativacao}}

Oferta válida até {{data_expiracao}} ⏰`,
    variaveis: ["{{nome}}", "{{plano_sugerido}}", "{{valor_original}}", "{{valor_com_desconto}}", "{{link_reativacao}}", "{{data_expiracao}}"],
  },
  {
    id: "w4", categoria: "Suporte", nome: "Confirmação de Suporte",
    corpo: `✅ *MeteorHub Suporte*

Olá {{nome}}, recebemos seu chamado #{{numero_chamado}}!

Nossa equipe vai responder em até *2 horas* em horário comercial.

Enquanto isso, acesse nossa base de conhecimento:
👉 https://help.meteorhub.com`,
    variaveis: ["{{nome}}", "{{numero_chamado}}"],
  },
];

const categoryColors: Record<string, string> = {
  Onboarding: "bg-blue-100 text-blue-700",
  Cobrança: "bg-amber-100 text-amber-700",
  Reativação: "bg-green-100 text-green-700",
  Upsell: "bg-purple-100 text-purple-700",
  Suporte: "bg-gray-100 text-gray-700",
};

export default function TemplatesPage() {
  const [activeTab, setActiveTab] = useState<"email" | "whatsapp">("email");
  const [preview, setPreview] = useState<typeof emailTemplates[0] | typeof whatsappTemplates[0] | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const templates = activeTab === "email" ? emailTemplates : whatsappTemplates;

  function copyTemplate(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
          <p className="text-sm text-gray-500 mt-1">Emails e mensagens WhatsApp prontos para disparar</p>
        </div>
        <Button className="gap-2 bg-red-600 hover:bg-red-700">
          <Plus className="h-4 w-4" />
          Novo template
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl border border-gray-200 overflow-hidden w-fit">
        <button
          onClick={() => setActiveTab("email")}
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors ${activeTab === "email" ? "bg-red-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
        >
          <Mail className="h-4 w-4" />
          Email ({emailTemplates.length})
        </button>
        <button
          onClick={() => setActiveTab("whatsapp")}
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors ${activeTab === "whatsapp" ? "bg-red-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
        >
          <Smartphone className="h-4 w-4" />
          WhatsApp ({whatsappTemplates.length})
        </button>
      </div>

      {/* Template grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {templates.map((tmpl: any) => (
          <Card key={tmpl.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${categoryColors[tmpl.categoria] || "bg-gray-100 text-gray-600"}`}>
                      {tmpl.categoria}
                    </span>
                  </div>
                  <CardTitle className="text-base">{tmpl.nome}</CardTitle>
                  {tmpl.assunto && (
                    <p className="text-xs text-gray-500 mt-0.5">Assunto: {tmpl.assunto}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => setPreview(tmpl)}
                    className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Preview"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => copyTemplate(tmpl.id, tmpl.corpo)}
                    className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                    title="Copiar"
                  >
                    {copied === tmpl.id ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors" title="Editar">
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Excluir">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap line-clamp-4 font-sans leading-relaxed">
                {tmpl.corpo}
              </pre>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {tmpl.variaveis.map((v: string) => (
                  <code key={v} className="text-[10px] bg-purple-50 text-purple-600 font-mono px-1.5 py-0.5 rounded">
                    {v}
                  </code>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="font-bold text-gray-900">{preview.nome}</h2>
                {(preview as any).assunto && (
                  <p className="text-xs text-gray-500 mt-0.5">Assunto: {(preview as any).assunto}</p>
                )}
              </div>
              <button onClick={() => setPreview(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-5">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed bg-gray-50 rounded-xl p-4">
                {preview.corpo}
              </pre>
              <div className="flex flex-wrap gap-2 mt-4">
                <p className="text-xs font-semibold text-gray-500 w-full">Variáveis disponíveis:</p>
                {preview.variaveis.map((v: string) => (
                  <code key={v} className="text-xs bg-purple-50 text-purple-600 font-mono px-2 py-1 rounded-lg">
                    {v}
                  </code>
                ))}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
              <Button onClick={() => copyTemplate(preview.id, preview.corpo)} className="gap-2">
                {copied === preview.id ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                Copiar template
              </Button>
              <Button variant="outline" onClick={() => setPreview(null)}>Fechar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
