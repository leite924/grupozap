"use client";

import { useState } from "react";
import {
  User,
  Bell,
  Globe,
  Shield,
  CreditCard,
  Trash2,
  CheckCircle2,
  UserPlus,
  MoreVertical,
  Crown,
  Eye,
  Edit3,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { mockTeam } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

const tabs = [
  { id: "profile", label: "Perfil", icon: User },
  { id: "team", label: "Equipe", icon: UserPlus },
  { id: "notifications", label: "Notificações", icon: Bell },
  { id: "billing", label: "Faturamento", icon: CreditCard },
  { id: "security", label: "Segurança", icon: Shield },
];

const roleLabels: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  admin: { label: "Admin", color: "text-purple-700 bg-purple-100", icon: Crown },
  moderator: { label: "Moderador", color: "text-blue-700 bg-blue-100", icon: Edit3 },
  viewer: { label: "Visualizador", color: "text-gray-600 bg-gray-100", icon: Eye },
};

const plans = [
  { id: "starter", name: "Starter", price: 97, groups: "até 10", campaigns: "1", users: "1" },
  { id: "pro", name: "Pro", price: 297, groups: "até 50", campaigns: "5", users: "5", current: true },
  { id: "scale", name: "Scale", price: 697, groups: "Ilimitado", campaigns: "Ilimitado", users: "20" },
  { id: "agency", name: "Agency", price: 1497, groups: "Ilimitado", campaigns: "Ilimitado", users: "Ilimitado" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col">
      <Header title="Configurações" description="Gerencie sua conta, equipe e plano" />

      <div className="p-8">
        <div className="flex gap-8">
          {/* Sidebar nav */}
          <nav className="w-48 shrink-0 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                  activeTab === tab.id
                    ? "bg-purple-50 text-purple-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="flex-1 space-y-6">
            {/* PROFILE */}
            {activeTab === "profile" && (
              <>
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Informações do Perfil</CardTitle>
                    <CardDescription>Atualize seus dados pessoais e de workspace</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    {/* Avatar */}
                    <div className="flex items-center gap-5">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-600 text-xl font-bold text-white">
                        HL
                      </div>
                      <div>
                        <Button size="sm" variant="outline">Trocar foto</Button>
                        <p className="text-xs text-gray-400 mt-1.5">JPG, PNG ou GIF. Máximo 2MB.</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Nome</Label>
                        <Input defaultValue="Henrique" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Sobrenome</Label>
                        <Input defaultValue="Lopes" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>E-mail</Label>
                        <Input type="email" defaultValue="henrique@meteorhub.com" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Telefone / WhatsApp</Label>
                        <Input type="tel" defaultValue="+55 81 99999-0000" />
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Nome do Workspace</Label>
                        <Input defaultValue="MeteorHub Pro" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Fuso Horário</Label>
                        <select className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                          <option>America/Sao_Paulo (UTC-3)</option>
                          <option>America/Manaus (UTC-4)</option>
                          <option>America/Belem (UTC-3)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      {saved && (
                        <span className="flex items-center gap-1.5 text-sm text-green-600">
                          <CheckCircle2 className="h-4 w-4" />
                          Salvo com sucesso
                        </span>
                      )}
                      <Button onClick={handleSave}>Salvar alterações</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm border-red-200">
                  <CardHeader>
                    <CardTitle className="text-red-600">Zona de Perigo</CardTitle>
                    <CardDescription>Ações irreversíveis para sua conta</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Excluir todos os dados</p>
                        <p className="text-xs text-gray-500">Remove permanentemente todos os grupos, campanhas e mensagens</p>
                      </div>
                      <Button variant="destructive" size="sm" className="gap-1.5">
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir dados
                      </Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Excluir conta</p>
                        <p className="text-xs text-gray-500">Remove sua conta e cancela a assinatura imediatamente</p>
                      </div>
                      <Button variant="destructive" size="sm" className="gap-1.5">
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir conta
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* TEAM */}
            {activeTab === "team" && (
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Membros da Equipe</CardTitle>
                      <CardDescription>{mockTeam.length} de 5 membros usados no plano Pro</CardDescription>
                    </div>
                    <Button size="sm" className="gap-1.5">
                      <UserPlus className="h-4 w-4" />
                      Convidar membro
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    {mockTeam.map((member) => {
                      const role = roleLabels[member.role];
                      const RoleIcon = role.icon;
                      return (
                        <div key={member.id} className="flex items-center gap-4 px-6 py-4">
                          {/* Avatar */}
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                            {member.avatarUrl}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${role.color}`}>
                                <RoleIcon className="h-2.5 w-2.5" />
                                {role.label}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400">{member.email}</p>
                          </div>

                          {/* Last active */}
                          <div className="text-right shrink-0">
                            <p className="text-xs text-gray-400">Último acesso</p>
                            <p className="text-xs text-gray-600">{formatDate(member.lastActive)}</p>
                          </div>

                          {/* Menu */}
                          <button className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Preferências de Notificação</CardTitle>
                  <CardDescription>Escolha quando e como receber alertas</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { label: "Grupo atingiu capacidade máxima", desc: "Alertar quando um grupo atingir 95% da capacidade", defaultOn: true },
                    { label: "Score de saúde crítico", desc: "Alertar quando o score de um grupo cair abaixo de 60", defaultOn: true },
                    { label: "Mensagem enviada com sucesso", desc: "Confirmar cada envio em massa", defaultOn: false },
                    { label: "Mensagem com falha", desc: "Alertar imediatamente em caso de falha no envio", defaultOn: true },
                    { label: "Nova compra rastreada", desc: "Notificar quando uma integração registrar uma venda", defaultOn: true },
                    { label: "Relatório semanal", desc: "Receber resumo de métricas toda segunda-feira", defaultOn: true },
                    { label: "Novo membro da equipe", desc: "Alertar quando alguém aceitar um convite", defaultOn: false },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                      </div>
                      <Switch defaultChecked={item.defaultOn} />
                    </div>
                  ))}

                  <Separator />

                  <div>
                    <p className="text-sm font-semibold text-gray-900 mb-3">Canais de notificação</p>
                    <div className="space-y-3">
                      {[
                        { label: "E-mail", defaultOn: true },
                        { label: "WhatsApp", defaultOn: false },
                        { label: "Push no navegador", defaultOn: true },
                      ].map((ch) => (
                        <div key={ch.label} className="flex items-center justify-between">
                          <Label>{ch.label}</Label>
                          <Switch defaultChecked={ch.defaultOn} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button onClick={handleSave} className="w-full">Salvar preferências</Button>
                </CardContent>
              </Card>
            )}

            {/* BILLING */}
            {activeTab === "billing" && (
              <>
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Plano Atual</CardTitle>
                    <CardDescription>Você está no plano Pro — renovação em 03/05/2026</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className={`rounded-xl border-2 p-5 transition-all ${
                            plan.current
                              ? "border-purple-500 bg-purple-50"
                              : "border-gray-200 hover:border-purple-300"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <p className={`font-bold text-lg ${plan.current ? "text-purple-700" : "text-gray-900"}`}>
                              {plan.name}
                            </p>
                            {plan.current && (
                              <span className="text-[10px] font-bold bg-purple-600 text-white rounded-full px-2 py-0.5">
                                ATUAL
                              </span>
                            )}
                          </div>
                          <p className="text-3xl font-bold text-gray-900 mb-1">
                            R$ {plan.price}
                            <span className="text-sm font-normal text-gray-400">/mês</span>
                          </p>
                          <ul className="space-y-1.5 mt-3 text-xs text-gray-600">
                            <li>{plan.groups} grupos</li>
                            <li>{plan.campaigns} campanhas ativas</li>
                            <li>{plan.users} {plan.users === "Ilimitado" ? "usuários" : "usuário(s)"}</li>
                          </ul>
                          {!plan.current && (
                            <Button size="sm" variant="outline" className="w-full mt-4">
                              {plans.indexOf(plan) > plans.findIndex(p => p.current) ? "Fazer upgrade" : "Fazer downgrade"}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Histórico de Faturas</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500">Data</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Plano</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Valor</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500">Status</th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500">PDF</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {[
                          { date: "03/04/2026", plan: "Pro", value: "R$ 297,00", status: "Pago" },
                          { date: "03/03/2026", plan: "Pro", value: "R$ 297,00", status: "Pago" },
                          { date: "03/02/2026", plan: "Pro", value: "R$ 297,00", status: "Pago" },
                          { date: "03/01/2026", plan: "Starter", value: "R$ 97,00", status: "Pago" },
                        ].map((inv, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="px-6 py-3 text-gray-600">{inv.date}</td>
                            <td className="px-4 py-3 text-gray-600">{inv.plan}</td>
                            <td className="px-4 py-3 text-right font-medium text-gray-900">{inv.value}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="text-xs font-medium text-green-700 bg-green-100 rounded-full px-2 py-0.5">
                                {inv.status}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-right">
                              <button className="text-xs text-purple-600 hover:underline">Download</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </>
            )}

            {/* SECURITY */}
            {activeTab === "security" && (
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Segurança da Conta</CardTitle>
                  <CardDescription>Gerencie senha e autenticação</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-900">Alterar Senha</h3>
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <Label>Senha atual</Label>
                        <Input type="password" placeholder="••••••••" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Nova senha</Label>
                        <Input type="password" placeholder="Mínimo 8 caracteres" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Confirmar nova senha</Label>
                        <Input type="password" placeholder="Repita a nova senha" />
                      </div>
                    </div>
                    <Button size="sm">Atualizar senha</Button>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Autenticação de dois fatores (2FA)</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Adiciona uma camada extra de proteção à sua conta</p>
                      </div>
                      <Switch />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-900">Sessões Ativas</h3>
                    {[
                      { device: "Chrome — Windows 10", location: "Recife, PE", time: "Agora", current: true },
                      { device: "Chrome — iPhone 15", location: "Recife, PE", time: "2 horas atrás", current: false },
                    ].map((session, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{session.device}</p>
                          <p className="text-xs text-gray-400">{session.location} · {session.time}</p>
                        </div>
                        {session.current ? (
                          <span className="text-xs text-green-600 font-medium bg-green-100 rounded-full px-2 py-0.5">Esta sessão</span>
                        ) : (
                          <button className="text-xs text-red-500 hover:text-red-600 font-medium">Encerrar</button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
