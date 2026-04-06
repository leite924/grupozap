import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCampaign } from "@/app/actions/campaigns";

export default function NewCampaignPage() {
  return (
    <div className="flex flex-col">
      <Header title="Nova Campanha" description="Configure um novo lançamento meteórico" />

      <div className="p-8 max-w-2xl space-y-6">
        <Link href="/campaigns" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-4 w-4" />
          Voltar para campanhas
        </Link>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Informações da Campanha</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createCampaign} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Nome da campanha *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Ex: Lançamento Abril — Curso de Tráfego"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="product">Nome do produto *</Label>
                <Input
                  id="product"
                  name="product"
                  placeholder="Ex: Método de Tráfego Pago 2.0"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="start_date">Data de início</Label>
                  <Input id="start_date" name="start_date" type="date" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cart_open_date">Abertura do carrinho</Label>
                  <Input id="cart_open_date" name="cart_open_date" type="date" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cart_close_date">Fechamento do carrinho</Label>
                  <Input id="cart_close_date" name="cart_close_date" type="date" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit">Criar Campanha</Button>
                <Link href="/campaigns">
                  <Button type="button" variant="outline">Cancelar</Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
