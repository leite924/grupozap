export type CampaignStatus = "draft" | "capturing" | "warming" | "open" | "closed";
export type MessageStatus = "scheduled" | "sent" | "failed";
export type UserRole = "admin" | "moderator" | "viewer";

export interface Campaign {
  id: string;
  name: string;
  product: string;
  status: CampaignStatus;
  startDate: string;
  cartOpenDate: string;
  cartCloseDate: string;
  totalGroups: number;
  totalMembers: number;
  totalLeads: number;
  totalSales: number;
  revenue: number;
  conversionRate: number;
  healthScore: number;
  createdAt: string;
}

export interface Group {
  id: string;
  campaignId: string;
  campaignName: string;
  name: string;
  inviteLink: string;
  capacity: number;
  membersCount: number;
  joinedToday: number;
  leftToday: number;
  healthScore: number;
  tags: string[];
  isOpen: boolean;
  createdAt: string;
}

export interface SmartLink {
  id: string;
  campaignId: string;
  slug: string;
  label: string;
  totalClicks: number;
  totalJoins: number;
  conversionRate: number;
  isActive: boolean;
}

export interface ScheduledMessage {
  id: string;
  campaignId: string;
  content: string;
  scheduledAt: string;
  sentAt?: string;
  status: MessageStatus;
  targetGroups: "all" | string[];
  targetLabel: string;
  sentCount?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  joinedAt: string;
  lastActive: string;
}

export interface Integration {
  id: string;
  name: string;
  type: "hotmart" | "kiwify" | "zapier" | "custom";
  isConnected: boolean;
  webhookUrl?: string;
  lastEvent?: string;
}

export interface AnalyticsData {
  date: string;
  members: number;
  joins: number;
  exits: number;
  messages: number;
  sales: number;
}

export interface DashboardMetrics {
  activeCampaigns: number;
  totalGroups: number;
  totalMembers: number;
  totalRevenue: number;
  avgConversionRate: number;
  scheduledMessages: number;
}
