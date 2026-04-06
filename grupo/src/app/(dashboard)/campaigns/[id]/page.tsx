import Link from "next/link";
import {
  ArrowLeft,
  Rocket,
  Users,
  TrendingUp,
  DollarSign,
  Calendar,
  Link2,
  MessageSquare,
  CheckCircle2,
  Circle,
  PlayCircle,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  mockCampaigns,
  mockGroups,
  mockMessages,
  mockSmartLinks,
} from "@/lib/mock-data";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
  getStatusColor,
  getStatusLabel,
  getHealthColor,
} from "@/lib/utils";

const timelineSteps = [
  { key: "capturing", label: "Captação", desc: "Leads entram nos grupos" },
  { key: "warming", label: "Aquecimento", desc: "Conteúdo de valor" },
  { key: "open", label: "Carrinho Aberto", desc: "24h de oferta" },
  { key: "closed", label: "Encerrado", desc: "Grupos excluídos" },
];

const statusOrder: Record<string, number> = {
  draft: -1, capturing: 0, warming: 1, open: 2, closed: 3,
};

export default function CampaignDetailPage({ params }: { params: { id: string } }) {
  const campaign = mockCampaigns.find((c) => c.id === params.id) ?? mockCampaigns[0];
  const groups = mockGroups.filter((g) => g.campaignId === campaign.id);
  const messages = mockMessages.filter((m) => m.campaignId === campaign.id);
  const links = mockSmartLinks.filter((l) => l.campaignId === campaign.id);
  const currentStep = statusOrder[campaign.status] ?? 0;

  return (
    <div className="flex flex-col">
      <Header
        title={campaign.name}
        description={campaign.product}
        action={{ label: "Editar Campanha" }}
      />

      <div className="p-8 space-y-6">
        {/* Back + status */}
        <div className="flex items-center justify-between">
          <Link
            href="/campaigns"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para campanhas
          </Link>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${getStatusColor(campaign.status)}`}>
            {getStatusLabel(campaign.status)}
          </span>
        </div>

        {/* Timeline */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              {timelineSteps.map((step, i) => {
                const stepOrder = i;
                const done = stepOrder < currentStep;
                const active = stepOrder === currentStep;
                return (
                  <div key={step.key} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                        done
                          ? "border-purple-600 bg-purple-600"
                          : active
                          ? "border-purple-600 bg-white"
                          : "border-gray-200 bg-white"
                      }`}>
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-white" />
                        ) : active ? (
                          <PlayCircle className="h-5 w-5 text-purple-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-300" />
                        )}
                      </div>
                      <div className="text-center">
                        <p className={`text-xs font-semibold ${active ? "text-purple-600" : done ? "text-gray-700" : "text-gray-400"}`}>
                          {step.label}
                        </p>
                        <p className="text-[10px] text-gray-400">{step.desc}</p>
                      </div>
                    </div>
                    {i < timelineSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-2 ${i < currentStep ? "bg-purple-600" : "bg-gray-200"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: "Total de Membros", value: formatNumber(campaign.totalMembers), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Leads Captados", value: formatNumber(campaign.totalLeads), icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
            { label: "Vendas", value: campaign.totalSales.toString(), icon: Rocket, color: "text-purple-600", bg: "bg-purple-50" },
            { label: "Receita", value: campaign.revenue > 0 ? formatCurrency(campaign.revenue) : "—", icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
          ].map((m) => (
            <Card key={m.label} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">{m.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{m.value}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.bg}`}>
                    <m.icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Smart Links */}
        {links.length > 0 && (
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Links Inteligentes</CardTitle>
                <Button variant="outline" size="sm">
                  <Link2 className="h-4 w-4 mr-2" />
                  Novo Link
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {links.map((link) => (
                  <div key={link.id} className="flex items-center gap-4 rounded-lg border border-gray-100 p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100">
                      <Link2 className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">{link.label}</p>
                        <span className={`text-[10px] rounded-full px-2 py-0.5 font-medium ${link.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {link.isActive ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      <p className="text-xs text-purple-600 font-mono mt-0.5">
                        meteorhub.app/{link.slug}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-6 text-center">
                      <div>
                        <p className="text-sm font-bold text-gray-900">{formatNumber(link.totalClicks)}</p>
                        <p className="text-[10px] text-gray-400">Cliques</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{formatNumber(link.totalJoins)}</p>
                        <p className="text-[10px] text-gray-400">Entradas</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-green-600">{link.conversionRate}%</p>
                        <p className="text-[10px] text-gray-400">Conversão</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Groups + Messages side by side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Groups */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Grupos ({groups.length})</CardTitle>
                <Link href="/groups" className="text-sm text-purple-600 hover:underline">
                  Ver todos
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {groups.slice(0, 5).map((group) => (
                  <div key={group.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{group.name}</p>
                      <div className="mt-1">
                        <Progress value={(group.membersCount / group.capacity) * 100} className="h-1" />
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {group.membersCount}/{group.capacity} · +{group.joinedToday} hoje
                      </p>
                    </div>
                    <span className={`shrink-0 text-xs font-bold ${getHealthColor(group.healthScore)}`}>
                      {group.healthScore}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Messages */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Mensagens ({messages.length})</CardTitle>
                <Link href="/messages" className="text-sm text-purple-600 hover:underline">
                  Ver todas
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {messages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3 px-6 py-3">
                    <MessageSquare className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 mb-1">
                        {formatDateTime(msg.scheduledAt)} · {msg.targetLabel}
                      </p>
                      <p className="text-sm text-gray-700 line-clamp-2">{msg.content}</p>
                    </div>
                    <span className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${getStatusColor(msg.status)}`}>
                      {getStatusLabel(msg.status)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
