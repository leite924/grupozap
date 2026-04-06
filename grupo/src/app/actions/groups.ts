"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getGroups(campaignId?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let query = supabase
    .from("groups")
    .select("*, campaigns(name, workspace_id)")
    .order("created_at", { ascending: true });

  if (campaignId) {
    query = query.eq("campaign_id", campaignId);
  }

  const { data } = await query;
  return data ?? [];
}

export async function createGroup(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("groups").insert({
    campaign_id: formData.get("campaign_id") as string,
    name: formData.get("name") as string,
    invite_link: formData.get("invite_link") as string || null,
    capacity: 1024,
    tags: [],
  });

  if (error) return { error: error.message };
  revalidatePath("/groups");
}

export async function toggleGroupOpen(id: string, isOpen: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("groups")
    .update({ is_open: isOpen })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/groups");
}
