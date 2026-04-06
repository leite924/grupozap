"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Zap, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

const benefits = [
  "Link inteligente com redirecionamento automático",
  "Agendamento de mensagens em massa",
  "Analytics completo por grupo e campanha",
  "Integração nativa com Hotmart e Kiwify",
  "Gestão de equipe com permissões",
];

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-8">
        <div className="text-center max-w-md space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mx-auto">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Conta criada!</h2>
          <p className="text-gray-500">
            Enviamos um e-mail de confirmação para <strong>{email}</strong>. Clique no link para ativar sua conta.
          </p>
          <Link href="/login">
            <Button className="mt-4">Ir para o login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[#0f0f1a] flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600">
            <Zap className="h-5 w-5 text-white" fill="white" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">MeteorHub</span>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-white leading-tight mb-3">
              Comece gratuitamente por{" "}
              <span className="text-purple-400">14 dias</span>
            </h2>
            <p className="text-white/50">Sem cartão de crédito. Cancele quando quiser.</p>
          </div>
          <ul className="space-y-4">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-600/30">
                  <Check className="h-3 w-3 text-purple-400" />
                </div>
                <span className="text-white/70">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-5">
          <p className="text-white/80 text-sm leading-relaxed italic">
            &ldquo;Com o MeteorHub consegui coordenar 87 grupos ao mesmo tempo e faturei R$340k em 24 horas.&rdquo;
          </p>
          <div className="flex items-center gap-3 mt-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">BF</div>
            <div>
              <p className="text-sm font-medium text-white">Bruno Ferreira</p>
              <p className="text-xs text-white/40">Produtor Digital — Hotmart</p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Criar sua conta</h1>
            <p className="text-gray-500 mt-2">14 dias grátis, sem cartão de crédito</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Nome completo</Label>
              <Input
                placeholder="João Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>E-mail</Label>
              <Input
                type="email"
                placeholder="voce@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Senha</Label>
              <Input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {loading ? "Criando conta..." : "Criar conta grátis — 14 dias"}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Já tem conta?{" "}
            <Link href="/login" className="text-purple-600 font-medium hover:underline">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
