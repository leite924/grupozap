import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Rocket, Users, DollarSign, TrendingUp, MessageSquare,
  ArrowUpRight, Zap, Clock,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatNumber, getStatusColor, getStatusLabel, getHealthColor, formatDateTime } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .single() as { data: { id: string } | null };

  const workspaceId = workspace?.id;

  const [campRes, grpRes, msgRes] = await Promise.all([
    supabase.from("campaigns").select("*").eq("workspace_id", workspaceId ?? "").order("created_at", { ascending: false }),
    supabase.from("groups").select("*").eq("workspace_id", workspaceId ?? ""),
    supabase.from("scheduled_messages").select("*").eq("status", "scheduled").order("scheduled_at", { ascending: true }).limit(3),
  ]);

  const campaigns: any[] = (campRes.data as any[]) ?? [];
  const groups: any[] = (grpRes.data as any[]) ?? [];
  const messages: any[] = (msgRes.data as any[]) ?? [];

  const activeCampaigns = campaigns.filter((c: any) => c.status !== "draft" && c.status !== "closed");
  const totalMembers = groups.reduce((a: number, g: any) => a + (g.members_count ?? 0), 0);
  const criticalGroups = groups.filter((g: any) => g.health_score < 70).slice(0, 4);

  const metricCards = [
    { title: "Campanhas Ativas", value: activeCampaigns.length.toString(), icon: Rocket, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Total de Membros", value: formatNumber(totalMembers), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total de Grupos", value: (groups ?? []).length.toString(), icon: Users, color: "text-teal-600", bg: "bg-teal-50" },
    { title: "Msgs Agendadas", value: (messages ?? []).length.toString(), icon: MessageSquare, color: "text-pink-600", bg: "bg-pink-50" },
  ];

  return (
    <div className="flex flex-col">
      <Header
        title="Dashboard"
        description="Visão geral das suas campanhas e grupos"
        action={{ label: "Nova Campanha", href: "/campaigns/new" }}
      />

      <div className="p-8 space-y-8">
        {/* Alert de campanha ativa */}
        {activeCampaigns.length > 0 && (
          <div className="flex items-center gap-3 rounded-xl bg-purple-600 px-5 py-4 text-white shadow-lg shadow-purple-600/20">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
              <Zap className="h-5 w-5" fill="white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">{activeCampaigns[0].name}</p>
              <p className="text-sm text-white/70">
                {getStatusLabel(activeCampaigns[0].status)} · Score {activeCampaigns[0].health_score}/100
              </p>
            </div>
            <Link
              href={`/campaigns/${activeCampaigns[0].id}`}
              className="shrink-0 flex items-center gap-1.5 rounded-lg bg-white/20 hover:bg-white/30 px-4 py-2 text-sm font-medium transition-colors"
            >
              Ver campanha <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Metrics */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {metricCards.map((card) => (
            <Card key={card.title} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900">{card.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg}`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Campanhas */}
          <div className="xl:col-span-3">
            <Card className="border-0 shadow-sm h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Campanhas Ativas</CardTitle>
                  <Link href="/campaigns" className="text-sm text-purple-600 hover:underline">Ver todas</Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {activeCampaigns.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <Rocket className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-sm text-gray-400 mb-3">Nenhuma campanha ativa</p>
                    <Link href="/campaigns/new" className="text-sm text-purple-600 font-medium hover:underline">
                      Criar primeira campanha →
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {activeCampaigns.map((campaign) => (
                      <Link
                        key={campaign.id}
                        href={`/campaigns/${campaign.id}`}
                        className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                          <Rocket className="h-5 w-5 text-purple-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-gray-900 truncate">{campaign.name}</p>
                            <span className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${getStatusColor(campaign.status)}`}>
                              {getStatusLabel(campaign.status)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400">{campaign.product}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className={`text-sm font-bold ${getHealthColor(campaign.health_score)}`}>
                            {campaign.health_score}/100
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="xl:col-span-2 space-y-6">
            {/* Próximas mensagens */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Próximas Mensagens</CardTitle>
                  <Link href="/messages" className="text-sm text-purple-600 hover:underline">Ver todas</Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {(messages ?? []).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">Sem mensagens agendadas</p>
                ) : (
                  (messages ?? []).map((msg) => (
                    <div key={msg.id} className="flex items-start gap-3 rounded-lg bg-gray-50 p-3">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-100">
                        <Clock className="h-3.5 w-3.5 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-600 mb-1">
                          {formatDateTime(msg.scheduled_at)}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-2">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Grupos em atenção */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Grupos em Atenção</CardTitle>
                  <Link href="/groups" className="text-sm text-purple-600 hover:underline">Ver todos</Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {criticalGroups.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">Todos os grupos estão saudáveis 🎉</p>
                ) : (
                  criticalGroups.map((group) => (
                    <div key={group.id} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-gray-700 truncate max-w-[60%]">{group.name}</p>
                        <span className={`text-xs font-bold ${getHealthColor(group.health_score)}`}>
                          {group.health_score}/100
                        </span>
                      </div>
                      <Progress value={group.health_score} className="h-1.5" />
                      <p className="text-[10px] text-gray-400">
                        {group.members_count}/{group.capacity} membros
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
