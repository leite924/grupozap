"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getMessages(campaignId?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let query = supabase
    .from("scheduled_messages")
    .select("*")
    .order("scheduled_at", { ascending: true });

  if (campaignId) {
    query = query.eq("campaign_id", campaignId);
  }

  const { data } = await query;
  return data ?? [];
}

export async function scheduleMessage(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("scheduled_messages").insert({
    campaign_id: formData.get("campaign_id") as string,
    content: formData.get("content") as string,
    scheduled_at: formData.get("scheduled_at") as string,
    target_groups: formData.get("target_groups") as string || "all",
    target_label: formData.get("target_label") as string || "Todos os grupos",
    status: "scheduled",
  });

  if (error) return { error: error.message };
  revalidatePath("/messages");
}

export async function deleteMessage(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("scheduled_messages")
    .delete()
    .eq("id", id)
    .eq("status", "scheduled");

  if (error) return { error: error.message };
  revalidatePath("/messages");
}
