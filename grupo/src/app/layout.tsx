import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MeteorHub — Gestão de Grupos para Lançamento Meteórico",
  description: "Plataforma SaaS para profissionais de marketing que usam lançamento meteórico. Gerencie grupos de WhatsApp, agende mensagens e acompanhe analytics em tempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
