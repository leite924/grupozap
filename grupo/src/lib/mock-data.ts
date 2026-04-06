import type {
  Campaign,
  Group,
  SmartLink,
  ScheduledMessage,
  TeamMember,
  Integration,
  AnalyticsData,
  DashboardMetrics,
} from "@/types";

export const mockCampaigns: Campaign[] = [
  {
    id: "1",
    name: "Lançamento Abril — Curso de Tráfego",
    product: "Método de Tráfego Pago 2.0",
    status: "warming",
    startDate: "2026-03-30",
    cartOpenDate: "2026-04-05",
    cartCloseDate: "2026-04-06",
    totalGroups: 42,
    totalMembers: 38750,
    totalLeads: 52000,
    totalSales: 387,
    revenue: 194850,
    conversionRate: 18.7,
    healthScore: 84,
    createdAt: "2026-03-15",
  },
  {
    id: "2",
    name: "Meteórico Black Friday — Mentoria Elite",
    product: "Mentoria Elite Perpétua",
    status: "closed",
    startDate: "2026-02-01",
    cartOpenDate: "2026-02-07",
    cartCloseDate: "2026-02-08",
    totalGroups: 28,
    totalMembers: 25000,
    totalLeads: 33000,
    totalSales: 512,
    revenue: 1536000,
    conversionRate: 23.1,
    healthScore: 91,
    createdAt: "2026-01-20",
  },
  {
    id: "3",
    name: "Semana de Lançamento — Copywriting",
    product: "Copy Que Vende",
    status: "capturing",
    startDate: "2026-04-08",
    cartOpenDate: "2026-04-14",
    cartCloseDate: "2026-04-15",
    totalGroups: 18,
    totalMembers: 9840,
    totalLeads: 14200,
    totalSales: 0,
    revenue: 0,
    conversionRate: 0,
    healthScore: 76,
    createdAt: "2026-03-25",
  },
  {
    id: "4",
    name: "Teste — Workshop Mindset",
    product: "Workshop Mindset de Alta Performance",
    status: "draft",
    startDate: "2026-04-20",
    cartOpenDate: "2026-04-26",
    cartCloseDate: "2026-04-27",
    totalGroups: 0,
    totalMembers: 0,
    totalLeads: 0,
    totalSales: 0,
    revenue: 0,
    conversionRate: 0,
    healthScore: 0,
    createdAt: "2026-04-01",
  },
];

export const mockGroups: Group[] = [
  { id: "g1", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #01", inviteLink: "https://chat.whatsapp.com/abc1", capacity: 1024, membersCount: 1018, joinedToday: 12, leftToday: 3, healthScore: 92, tags: ["tráfego pago", "principal"], isOpen: true, createdAt: "2026-03-30" },
  { id: "g2", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #02", inviteLink: "https://chat.whatsapp.com/abc2", capacity: 1024, membersCount: 1001, joinedToday: 8, leftToday: 5, healthScore: 88, tags: ["tráfego pago"], isOpen: true, createdAt: "2026-03-30" },
  { id: "g3", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #03", inviteLink: "https://chat.whatsapp.com/abc3", capacity: 1024, membersCount: 987, joinedToday: 22, leftToday: 1, healthScore: 95, tags: ["email list"], isOpen: true, createdAt: "2026-03-31" },
  { id: "g4", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #04", inviteLink: "https://chat.whatsapp.com/abc4", capacity: 1024, membersCount: 756, joinedToday: 45, leftToday: 2, healthScore: 79, tags: ["orgânico"], isOpen: true, createdAt: "2026-04-01" },
  { id: "g5", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #05", inviteLink: "https://chat.whatsapp.com/abc5", capacity: 1024, membersCount: 543, joinedToday: 67, leftToday: 8, healthScore: 65, tags: ["tráfego pago"], isOpen: true, createdAt: "2026-04-02" },
  { id: "g6", campaignId: "1", campaignName: "Lançamento Abril — Curso de Tráfego", name: "Tráfego Pago 2.0 — VIP #06", inviteLink: "https://chat.whatsapp.com/abc6", capacity: 1024, membersCount: 312, joinedToday: 98, leftToday: 15, healthScore: 58, tags: ["tráfego pago"], isOpen: true, createdAt: "2026-04-02" },
  { id: "g7", campaignId: "3", campaignName: "Semana de Lançamento — Copywriting", name: "Copy Que Vende — Elite #01", inviteLink: "https://chat.whatsapp.com/xyz1", capacity: 1024, membersCount: 891, joinedToday: 120, leftToday: 6, healthScore: 82, tags: ["email list"], isOpen: true, createdAt: "2026-04-08" },
  { id: "g8", campaignId: "3", campaignName: "Semana de Lançamento — Copywriting", name: "Copy Que Vende — Elite #02", inviteLink: "https://chat.whatsapp.com/xyz2", capacity: 1024, membersCount: 654, joinedToday: 88, leftToday: 4, healthScore: 77, tags: ["tráfego pago"], isOpen: true, createdAt: "2026-04-09" },
];

export const mockSmartLinks: SmartLink[] = [
  { id: "sl1", campaignId: "1", slug: "tp2-principal", label: "Link Principal", totalClicks: 58420, totalJoins: 38750, conversionRate: 66.3, isActive: true },
  { id: "sl2", campaignId: "1", slug: "tp2-yt", label: "YouTube Ads", totalClicks: 18200, totalJoins: 12400, conversionRate: 68.1, isActive: true },
  { id: "sl3", campaignId: "1", slug: "tp2-ig", label: "Instagram Stories", totalClicks: 22100, totalJoins: 14200, conversionRate: 64.2, isActive: true },
  { id: "sl4", campaignId: "1", slug: "tp2-email", label: "Email List", totalClicks: 11800, totalJoins: 9800, conversionRate: 83.1, isActive: true },
];

export const mockMessages: ScheduledMessage[] = [
  { id: "m1", campaignId: "1", content: "🚀 Bem-vindo ao grupo VIP do Método de Tráfego Pago 2.0! Aqui você vai descobrir como escalar suas campanhas com previsibilidade. Fique atento — grandes revelações vêm aí. Regras do grupo: apenas admins postam. Dúvidas? Mande mensagem no privado.", scheduledAt: "2026-03-30T09:00:00", sentAt: "2026-03-30T09:00:12", status: "sent", targetGroups: "all", targetLabel: "Todos os grupos", sentCount: 42 },
  { id: "m2", campaignId: "1", content: "📊 Dia 2 — Você sabia que 90% dos anunciantes perdem dinheiro por não saber ler os dados do Meta Ads? Amanhã vou revelar o método que uso para fazer R$1 virar R$7 consistentemente. Prepare o papel e caneta!", scheduledAt: "2026-03-31T10:00:00", sentAt: "2026-03-31T10:00:08", status: "sent", targetGroups: "all", targetLabel: "Todos os grupos", sentCount: 42 },
  { id: "m3", campaignId: "1", content: "🔥 ATENÇÃO — Amanhã às 20h vou abrir o acesso ao Método de Tráfego Pago 2.0 APENAS para quem está nesse grupo. Condições especiais e bônus exclusivos que NUNCA serão repetidos. Se prepare!", scheduledAt: "2026-04-04T18:00:00", sentAt: "2026-04-04T18:00:15", status: "sent", targetGroups: "all", targetLabel: "Todos os grupos", sentCount: 42 },
  { id: "m4", campaignId: "1", content: "🛒 ABERTO! O carrinho está aberto AGORA. Acesse o link abaixo e garanta sua vaga com o bônus exclusivo de R$500 que fecha em 24 horas. 👉 [LINK DE COMPRA] Você merece esse resultado!", scheduledAt: "2026-04-05T20:00:00", status: "scheduled", targetGroups: "all", targetLabel: "Todos os grupos" },
  { id: "m5", campaignId: "1", content: "⚡ Faltam apenas 6 HORAS para o carrinho fechar! Já são [NUMERO] alunos dentro. Não deixe para depois — depois não existe. 👉 [LINK DE COMPRA]", scheduledAt: "2026-04-06T14:00:00", status: "scheduled", targetGroups: "all", targetLabel: "Todos os grupos" },
  { id: "m6", campaignId: "1", content: "🔴 ÚLTIMA HORA! Faltam 60 minutos. Após isso o grupo será ENCERRADO e o desconto nunca mais volta. 👉 [LINK DE COMPRA]", scheduledAt: "2026-04-06T19:00:00", status: "scheduled", targetGroups: "all", targetLabel: "Todos os grupos" },
];

export const mockTeam: TeamMember[] = [
  { id: "tm1", name: "Henrique Lopes", email: "henrique@meteorhub.com", role: "admin", avatarUrl: "HL", joinedAt: "2026-01-01", lastActive: "2026-04-03" },
  { id: "tm2", name: "Camila Fernandes", email: "camila@meteorhub.com", role: "moderator", avatarUrl: "CF", joinedAt: "2026-02-10", lastActive: "2026-04-02" },
  { id: "tm3", name: "Rafael Sousa", email: "rafael@meteorhub.com", role: "moderator", avatarUrl: "RS", joinedAt: "2026-03-01", lastActive: "2026-04-03" },
  { id: "tm4", name: "Amanda Costa", email: "amanda@agencia.com", role: "viewer", avatarUrl: "AC", joinedAt: "2026-03-20", lastActive: "2026-04-01" },
];

export const mockIntegrations: Integration[] = [
  { id: "i1", name: "Hotmart", type: "hotmart", isConnected: true, webhookUrl: "https://meteorhub.com/api/webhooks/hotmart/wh_abc123", lastEvent: "2026-04-03T14:22:00" },
  { id: "i2", name: "Kiwify", type: "kiwify", isConnected: false },
  { id: "i3", name: "Zapier", type: "zapier", isConnected: false },
  { id: "i4", name: "Webhook Personalizado", type: "custom", isConnected: false },
];

export const mockAnalytics: AnalyticsData[] = [
  { date: "2026-03-30", members: 4200, joins: 4200, exits: 0, messages: 1, sales: 0 },
  { date: "2026-03-31", members: 10800, joins: 6800, exits: 200, messages: 1, sales: 0 },
  { date: "2026-04-01", members: 18900, joins: 8400, exits: 300, messages: 0, sales: 0 },
  { date: "2026-04-02", members: 26500, joins: 8100, exits: 500, messages: 1, sales: 0 },
  { date: "2026-04-03", members: 38750, joins: 12800, exits: 550, messages: 1, sales: 0 },
  { date: "2026-04-04", members: 37200, joins: 1200, exits: 2750, messages: 2, sales: 0 },
  { date: "2026-04-05", members: 35800, joins: 500, exits: 1900, messages: 1, sales: 0 },
];

export const mockDashboardMetrics: DashboardMetrics = {
  activeCampaigns: 2,
  totalGroups: 60,
  totalMembers: 48590,
  totalRevenue: 1730850,
  avgConversionRate: 20.9,
  scheduledMessages: 3,
};
