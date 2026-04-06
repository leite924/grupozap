import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Proxy seguro para a UazAPI — o token nunca fica exposto no frontend
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const { action, instance_id } = body;

  // Busca a instância do workspace do usuário
  const { data: ws } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single();

  const { data: instance } = await supabase
    .from("whatsapp_instances")
    .select("*")
    .eq("workspace_id", ws?.id)
    .eq("id", instance_id)
    .single();

  if (!instance) return NextResponse.json({ error: "Instância não encontrada" }, { status: 404 });

  const base = instance.api_url.replace(/\/$/, "");
  const token = instance.api_token;
  const instName = instance.instance_name;

  try {
    let url = "";
    let method = "GET";
    let reqBody: any = undefined;

    switch (action) {
      case "qrcode":
        url = `${base}/instance/qrcode/${instName}`;
        break;
      case "status":
        url = `${base}/instance/connectionState/${instName}`;
        break;
      case "connect":
        url = `${base}/instance/connect/${instName}`;
        break;
      case "logout":
        url = `${base}/instance/logout/${instName}`;
        method = "DELETE";
        break;
      default:
        return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
    }

    const res = await fetch(url, {
      method,
      headers: {
        "apikey": token,
        "Content-Type": "application/json",
      },
      body: reqBody ? JSON.stringify(reqBody) : undefined,
    });

    const data = await res.json();

    // Atualiza status no banco
    if (action === "status") {
      const connected = data?.instance?.state === "open";
      await supabase.from("whatsapp_instances").update({
        status: connected ? "connected" : "disconnected",
        phone: data?.instance?.wid?.user ?? null,
      }).eq("id", instance_id);
    }
    if (action === "qrcode" && data?.base64) {
      await supabase.from("whatsapp_instances").update({
        status: "qr_pending",
        qr_code: data.base64,
      }).eq("id", instance_id);
    }
    if (action === "logout") {
      await supabase.from("whatsapp_instances").update({
        status: "disconnected",
        phone: null,
        qr_code: null,
      }).eq("id", instance_id);
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Erro ao conectar com a UazAPI" }, { status: 500 });
  }
}

// Cria uma nova instância
export async function PUT(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { api_url, api_token, instance_name } = await req.json();

  const { data: ws } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single();

  // Tenta criar a instância na UazAPI
  const base = api_url.replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/instance/create`, {
      method: "POST",
      headers: { "apikey": api_token, "Content-Type": "application/json" },
      body: JSON.stringify({ instanceName: instance_name, qrcode: true }),
    });
    const data = await res.json();
    if (!res.ok) return NextResponse.json({ error: data?.message ?? "Erro na UazAPI" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Não foi possível conectar à UazAPI. Verifique a URL e o token." }, { status: 500 });
  }

  // Salva no banco
  const { data: saved, error } = await supabase.from("whatsapp_instances").insert({
    workspace_id: ws?.id,
    instance_name,
    api_url,
    api_token,
    status: "disconnected",
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(saved);
}

// Lista instâncias do workspace
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { data: ws } = await supabase
    .from("workspaces").select("id").eq("owner_id", user.id).single();

  const { data } = await supabase
    .from("whatsapp_instances")
    .select("id, instance_name, phone, status, api_url, created_at")
    .eq("workspace_id", ws?.id ?? "")
    .order("created_at");

  return NextResponse.json(data ?? []);
}

// Deleta instância
export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await req.json();
  await supabase.from("whatsapp_instances").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
