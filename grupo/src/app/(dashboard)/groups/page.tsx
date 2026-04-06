"use client";

import { useState, useEffect } from "react";
import { Users, Link2, ExternalLink, Plus, Search, QrCode, Copy, TrendingUp, TrendingDown } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/client";
import { formatNumber, getHealthColor, getHealthLabel } from "@/lib/utils";

export default function GroupsPage() {
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newGroup, setNewGroup] = useState({ campaign_id: "", name: "", invite_link: "" });
  const [newLink, setNewLink] = useState({ campaign_id: "", label: "", slug: "" });
  const [showLinkForm, setShowLinkForm] = useState(false);

  const supabase = createClient();

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: ws } = await supabase.from("workspaces").select("id").eq("owner_id", user.id).single();
    if (!ws) return;

    const [{ data: g }, { data: l }, { data: c }] = await Promise.all([
      supabase.from("groups").select("*, campaigns(name)").order("created_at"),
      supabase.from("smart_links").select("*, campaigns(name)").order("created_at"),
      supabase.from("campaigns").select("id, name").eq("workspace_id", ws.id).neq("status", "closed"),
    ]);

    setGroups((g as any[]) ?? []);
    setLinks((l as any[]) ?? []);
    setCampaigns((c as any[]) ?? []);
    setLoading(false);
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from("groups").insert({ ...newGroup, capacity: 1024, tags: [] });
    setNewGroup({ campaign_id: "", name: "", invite_link: "" });
    setShowForm(false);
    load();
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from("smart_links").insert({ ...newLink, is_active: true });
    setNewLink({ campaign_id: "", label: "", slug: "" });
    setShowLinkForm(false);
    load();
  };

  const toggleGroup = async (id: string, current: boolean) => {
    await supabase.from("groups").update({ is_open: !current }).eq("id", id);
    setGroups(groups.map(g => g.id === id ? { ...g, is_open: !current } : g));
  };

  const filtered = groups.filter(g =>
    g.name?.toLowerCase().includes(search.toLowerCase()) ||
    g.campaigns?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const totalMembers = groups.reduce((a, g) => a + (g.members_count ?? 0), 0);
  const totalCapacity = groups.reduce((a, g) => a + (g.capacity ?? 1024), 0);
  const fullGroups = groups.filter(g => g.members_count >= g.capacity * 0.95).length;

  return (
    <div className="flex flex-col">
      <Header title="Grupos" description="Gerencie todos os grupos das suas campanhas" />

      <div className="p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total de grupos", value: groups.length },
            { label: "Total de membros", value: formatNumber(totalMembers) },
            { label: "Capacidade usada", value: totalCapacity > 0 ? `${Math.round((totalMembers / totalCapacity) * 100)}%` : "0%" },
            { label: "Grupos quase cheios", value: fullGroups },
          ].map((s) => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Smart Links */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-purple-600" />
                Links Inteligentes
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowLinkForm(!showLinkForm)}>
                <Plus className="h-4 w-4 mr-1.5" />
                Novo Link
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* New link form */}
            {showLinkForm && (
              <form onSubmit={handleAddLink} className="rounded-lg border border-purple-200 bg-purple-50/50 p-4 space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Campanha</Label>
                    <select
                      className="flex h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      value={newLink.campaign_id}
                      onChange={e => setNewLink({ ...newLink, campaign_id: e.target.value })}
                      required
                    >
                      <option value="">Selecione...</option>
                      {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Rótulo</Label>
                    <Input placeholder="Ex: Instagram Ads" value={newLink.label} onChange={e => setNewLink({ ...newLink, label: e.target.value })} required className="h-9 text-sm" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Slug (URL)</Label>
                    <Input placeholder="Ex: meu-link-ig" value={newLink.slug} onChange={e => setNewLink({ ...newLink, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} required className="h-9 text-sm" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Criar Link</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setShowLinkForm(false)}>Cancelar</Button>
                </div>
              </form>
            )}

            {links.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum link criado ainda</p>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {links.map(link => (
                  <div key={link.id} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                      <Link2 className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900">{link.label}</p>
                        <span className={`text-[10px] rounded-full px-2 py-0.5 font-medium ${link.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                          {link.is_active ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      <p className="text-xs text-purple-600 font-mono">meteorhub.app/{link.slug}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                        <span><b className="text-gray-700">{link.total_clicks}</b> cliques</span>
                        <span><b className="text-gray-700">{link.total_joins}</b> entradas</span>
                        {link.total_clicks > 0 && (
                          <span className="text-green-600 font-semibold">
                            {Math.round((link.total_joins / link.total_clicks) * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(`https://meteorhub.app/${link.slug}`, link.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-colors"
                      >
                        {copied === link.id ? <span className="text-[9px] text-green-600 font-bold">OK!</span> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Groups table */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Todos os Grupos</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative w-56">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder="Buscar grupos..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
                </div>
                <Button size="sm" onClick={() => setShowForm(!showForm)} className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Adicionar Grupo
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add group form */}
            {showForm && (
              <form onSubmit={handleAddGroup} className="rounded-lg border border-purple-200 bg-purple-50/50 p-4 space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Campanha</Label>
                    <select
                      className="flex h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      value={newGroup.campaign_id}
                      onChange={e => setNewGroup({ ...newGroup, campaign_id: e.target.value })}
                      required
                    >
                      <option value="">Selecione...</option>
                      {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Nome do grupo</Label>
                    <Input placeholder="Ex: VIP #01" value={newGroup.name} onChange={e => setNewGroup({ ...newGroup, name: e.target.value })} required className="h-9 text-sm" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Link de convite</Label>
                    <Input placeholder="https://chat.whatsapp.com/..." value={newGroup.invite_link} onChange={e => setNewGroup({ ...newGroup, invite_link: e.target.value })} className="h-9 text-sm" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Salvar Grupo</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="py-12 text-center text-sm text-gray-400">Carregando grupos...</div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400">Nenhum grupo encontrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Grupo</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Campanha</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Membros</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Saúde</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.map(group => (
                      <tr key={group.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">{group.name}</p>
                          {group.tags?.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {group.tags.map((tag: string) => (
                                <span key={tag} className="text-[10px] bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{tag}</span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-gray-500 text-xs max-w-[160px] truncate">{group.campaigns?.name ?? "—"}</p>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col items-center gap-1">
                            <span className="font-semibold text-gray-900">{(group.members_count ?? 0).toLocaleString("pt-BR")}</span>
                            <Progress value={((group.members_count ?? 0) / (group.capacity ?? 1024)) * 100} className="h-1 w-16" />
                            <span className="text-[10px] text-gray-400">{Math.round(((group.members_count ?? 0) / (group.capacity ?? 1024)) * 100)}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`text-lg font-bold ${getHealthColor(group.health_score ?? 100)}`}>
                            {group.health_score ?? 100}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <button
                            onClick={() => toggleGroup(group.id, group.is_open)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${group.is_open ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                          >
                            {group.is_open ? "Aberto" : "Fechado"}
                          </button>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleCopy(group.invite_link ?? "", group.id)}
                              disabled={!group.invite_link}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-colors disabled:opacity-30"
                            >
                              {copied === group.id ? <span className="text-[9px] text-green-600 font-bold">OK!</span> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                            {group.invite_link && (
                              <a href={group.invite_link} target="_blank" rel="noopener noreferrer"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-colors">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
