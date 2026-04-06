import Link from "next/link";
import { redirect } from "next/navigation";
import { Rocket, Plus, Calendar } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/server";
import { formatDate, getStatusColor, getStatusLabel, getHealthColor, getHealthLabel } from "@/lib/utils";

export default async function CampaignsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: workspace } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single() as { data: { id: string } | null };

  const workspaceId = workspace?.id ?? "";

  const { data: campaigns } = workspaceId
    ? await supabase.from("campaigns").select("*").eq("workspace_id", workspaceId).order("created_at", { ascending: false }) as { data: any[] | null }
    : { data: null };

  const list: any[] = campaigns ?? [];

  return (
    <div className="flex flex-col">
      <Header
        title="Campanhas"
        description="Gerencie todos os seus lançamentos meteóricos"
        action={{ label: "Nova Campanha", href: "/campaigns/new" }}
      />

      <div className="p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total", value: list.length },
            { label: "Ativas", value: list.filter(c => !["draft","closed"].includes(c.status)).length },
            { label: "Encerradas", value: list.filter(c => c.status === "closed").length },
            { label: "Rascunhos", value: list.filter(c => c.status === "draft").length },
          ].map((s) => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Campaign list */}
        <div className="space-y-4">
          {list.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 flex flex-col items-center gap-4">
                <Rocket className="h-12 w-12 text-gray-200" />
                <div className="text-center">
                  <p className="font-semibold text-gray-600">Nenhuma campanha ainda</p>
                  <p className="text-sm text-gray-400 mt-1">Crie sua primeira campanha meteórica</p>
                </div>
                <Link
                  href="/campaigns/new"
                  className="flex items-center gap-2 rounded-lg bg-purple-600 text-white px-5 py-2.5 text-sm font-medium hover:bg-purple-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Criar Campanha
                </Link>
              </CardContent>
            </Card>
          ) : (
            list.map((campaign) => (
              <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                        <Rocket className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                            {campaign.name}
                          </h3>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(campaign.status)}`}>
                            {getStatusLabel(campaign.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">{campaign.product}</p>

                        {(campaign.start_date || campaign.cart_open_date) && (
                          <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                            {campaign.start_date && (
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" />
                                Início: {formatDate(campaign.start_date)}
                              </span>
                            )}
                            {campaign.cart_open_date && (
                              <span className="text-orange-500 font-medium">
                                Carrinho: {formatDate(campaign.cart_open_date)}
                              </span>
                            )}
                            {campaign.cart_close_date && (
                              <span className="text-red-500 font-medium">
                                Fecha: {formatDate(campaign.cart_close_date)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {campaign.health_score > 0 && (
                        <div className="shrink-0 flex flex-col items-center gap-1 w-20">
                          <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-4 border-gray-100">
                            <span className={`text-lg font-bold ${getHealthColor(campaign.health_score)}`}>
                              {campaign.health_score}
                            </span>
                          </div>
                          <p className={`text-[10px] font-medium ${getHealthColor(campaign.health_score)}`}>
                            {getHealthLabel(campaign.health_score)}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>

        {/* CTA nova campanha */}
        {list.length > 0 && (
          <Link href="/campaigns/new">
            <Card className="border-2 border-dashed border-purple-200 hover:border-purple-400 transition-colors cursor-pointer group bg-purple-50/50 shadow-none">
              <CardContent className="p-8 flex flex-col items-center gap-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 group-hover:bg-purple-200 transition-colors">
                  <Plus className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700 group-hover:text-purple-600 transition-colors">Criar nova campanha</p>
                  <p className="text-sm text-gray-400 mt-1">Configure um novo lançamento meteórico em minutos</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>
    </div>
  );
}
