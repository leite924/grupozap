export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          avatar_url: string | null;
          plan: "starter" | "pro" | "scale" | "agency";
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          owner_id: string;
          timezone: string;
          logo_url: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["workspaces"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["workspaces"]["Insert"]>;
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: "admin" | "moderator" | "viewer";
          joined_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["workspace_members"]["Row"], "id" | "joined_at">;
        Update: Partial<Database["public"]["Tables"]["workspace_members"]["Insert"]>;
      };
      campaigns: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          product: string;
          status: "draft" | "capturing" | "warming" | "open" | "closed";
          start_date: string | null;
          cart_open_date: string | null;
          cart_close_date: string | null;
          health_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["campaigns"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["campaigns"]["Insert"]>;
      };
      groups: {
        Row: {
          id: string;
          campaign_id: string;
          name: string;
          invite_link: string | null;
          capacity: number;
          members_count: number;
          joined_today: number;
          left_today: number;
          health_score: number;
          tags: string[];
          is_open: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["groups"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["groups"]["Insert"]>;
      };
      smart_links: {
        Row: {
          id: string;
          campaign_id: string;
          slug: string;
          label: string;
          total_clicks: number;
          total_joins: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["smart_links"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["smart_links"]["Insert"]>;
      };
      scheduled_messages: {
        Row: {
          id: string;
          campaign_id: string;
          content: string;
          scheduled_at: string;
          sent_at: string | null;
          status: "scheduled" | "sent" | "failed";
          target_groups: string;
          target_label: string;
          sent_count: number | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["scheduled_messages"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["scheduled_messages"]["Insert"]>;
      };
      integrations: {
        Row: {
          id: string;
          workspace_id: string;
          type: "hotmart" | "kiwify" | "zapier" | "custom" | "whatsapp";
          name: string;
          is_connected: boolean;
          config: Json;
          last_event_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["integrations"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["integrations"]["Insert"]>;
      };
      whatsapp_instances: {
        Row: {
          id: string;
          workspace_id: string;
          instance_name: string;
          phone: string | null;
          status: "connected" | "disconnected" | "qr_pending";
          qr_code: string | null;
          api_url: string;
          api_token: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["whatsapp_instances"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["whatsapp_instances"]["Insert"]>;
      };
    };
  };
}
