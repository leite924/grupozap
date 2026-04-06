"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getCampaigns() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: workspace } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single();

  if (!workspace) return [];

  const { data } = await supabase
    .from("campaigns").select("*")
    .eq("workspace_id", workspace.id)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function createCampaign(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: workspace } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single();

  if (!workspace) redirect("/dashboard");

  await supabase.from("campaigns").insert({
    workspace_id: workspace.id,
    name: formData.get("name") as string,
    product: formData.get("product") as string,
    status: "draft",
    start_date: (formData.get("start_date") as string) || null,
    cart_open_date: (formData.get("cart_open_date") as string) || null,
    cart_close_date: (formData.get("cart_close_date") as string) || null,
  });

  revalidatePath("/campaigns");
  redirect("/campaigns");
}

export async function updateCampaignStatus(id: string, status: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("campaigns").update({ status }).eq("id", id);
  revalidatePath("/campaigns");
}
