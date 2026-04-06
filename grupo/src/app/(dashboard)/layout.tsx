import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, email, plan")
    .eq("id", user.id)
    .single() as { data: { name: string; email: string; plan: string } | null };

  const name = profile?.name ?? user.email ?? "Usuário";
  const email = profile?.email ?? user.email ?? "";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        userName={name}
        userEmail={email}
        userInitials={initials}
        plan={profile?.plan ?? "starter"}
      />
      <main className="flex-1 flex flex-col min-w-0 ml-64">
        {children}
      </main>
    </div>
  );
}
