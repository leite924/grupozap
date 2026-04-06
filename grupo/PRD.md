# PRD — MeteorHub
## Plataforma SaaS de Gestão de Grupos para Lançamento Meteórico

**Versão:** 1.0  
**Data:** Abril 2026  
**Status:** Aprovado para desenvolvimento

---

## 1. Visão Geral do Produto

### Problema
Profissionais de marketing digital que utilizam o método **Lançamento Meteórico** (técnica criada por Talles Quinderé) gerenciam dezenas ou centenas de grupos de WhatsApp simultaneamente durante uma campanha de 5 a 7 dias. O processo atual envolve: distribuição manual de leads entre grupos, envio manual de mensagens copiadas para cada grupo, ausência total de métricas, dificuldade em coordenar equipes de moderadores e risco elevado de banimento de contas.

### Solução
O **MeteorHub** é uma plataforma SaaS especializada que centraliza e automatiza toda a operação de lançamento meteórico: redirecionamento inteligente de leads, agendamento de mensagens em massa, analytics detalhado de engajamento, gestão de equipe e integração nativa com plataformas de venda como Hotmart e Kiwify.

### Proposta de Valor
> "Do link de captação à venda: gerencie centenas de grupos de WhatsApp em um único painel, com automação total e analytics que nenhum concorrente oferece."

---

## 2. Contexto de Mercado

### O Método Lançamento Meteórico
- Criado em 2016 por Talles Quinderé para Black Friday
- Usa grupos de WhatsApp como canal principal de comunicação (abertura de 80-90% vs 20-25% do e-mail)
- Duração: 5 a 7 dias, com carrinho aberto por apenas 24h
- Taxa média de conversão: 10-30% (média histórica ~20,5%)
- Um lançamento grande pode ter 100-200 grupos simultâneos (limite: 1024 membros/grupo)

### Concorrentes

| Produto | Pontos Fortes | Gaps / Fraquezas |
|---|---|---|
| **JoinZapp** | Ferramenta oficial, brand recognition, 3bi+ redirecionamentos | Caro, analytics básico, sem integração com plataformas de venda |
| **Meu Grupo VIP** | Preço acessível, simples | Analytics mínimo, sem gestão de equipe |
| **Grupzap** | 50% mais barato que concorrentes | Interface ruim, funcionalidades limitadas |
| **Grupos Inteligentes** | Blog com conteúdo, UI melhorada | Produto jovem, pouca tração |
| **My Group Metrics** | Foco em analytics (único) | Não gerencia grupos, produto incompleto |

### Diferenciais Competitivos do MeteorHub

1. **Analytics completo + funil de conversão** (nenhum concorrente oferece integração do grupo até a venda)
2. **Integração nativa Hotmart/Kiwify** (rastreia quem comprou e veio de qual grupo)
3. **Gestão de equipe com permissões granulares** (moderadores com acesso restrito por grupo)
4. **Content Calendar visual** para planejar e agendar a sequência de mensagens do lançamento
5. **Score de engajamento por grupo** (identifica grupos que precisam de atenção antes da abertura do carrinho)
6. **Multi-workspace** para agências que gerenciam múltiplos clientes

---

## 3. Usuários-Alvo

### Persona Primária: O Produtor Digital
- Vende infoprodutos (cursos, mentorias, ebooks) na Hotmart, Kiwify ou Eduzz
- Faz 2-6 lançamentos meteóricos por ano
- Tem orçamento de tráfego pago de R$5k a R$100k por lançamento
- Já usou ou usa JoinZapp / Meu Grupo VIP
- Dor: perde vendas por falta de visibilidade do que acontece dentro dos grupos

### Persona Secundária: O Gestor de Lançamento
- Profissional contratado para operar lançamentos de terceiros
- Gerencia simultaneamente 2-5 lançamentos de clientes diferentes
- Precisa de relatórios para apresentar aos clientes
- Dor: tempo gasto em operações manuais repetitivas

### Persona Terciária: A Agência de Marketing
- Gerencia múltiplos clientes e lançamentos
- Precisa de multi-workspace com isolamento por cliente
- Dor: visibilidade centralizada de todos os lançamentos ativos

---

## 4. Funcionalidades (MVP)

### 4.1 Link Inteligente (Core Feature)
- Geração de um link único por campanha
- Redirecionamento automático para o grupo com vagas disponíveis
- Rotação entre grupos conforme capacidade (respeita o limite de 1.024 membros)
- Contador em tempo real de membros por grupo
- Suporte a múltiplos links (ex: um por fonte de tráfego para trackear ROI)
- QR Code gerado automaticamente para cada link

### 4.2 Gerenciador de Campanhas
- Criação de campanhas com nome, produto, datas de início e encerramento
- Timeline visual da campanha (pré-captação → aquecimento → carrinho → encerramento)
- Status da campanha: Rascunho / Captando / Aquecendo / Carrinho Aberto / Encerrada
- Múltiplas campanhas simultâneas por workspace

### 4.3 Gerenciador de Grupos
- Cadastro de grupos por campanha (nome, link de convite, capacidade atual)
- Visão geral de todos os grupos: capacidade, membros, engajamento
- Abertura/fechamento manual de grupos por admin
- Tags por grupo (ex: "tráfego pago", "base orgânica", "lista de e-mail")
- Exportação de dados dos grupos (CSV)

### 4.4 Agendador de Mensagens em Massa
- Criação de mensagens com texto, emojis e variáveis dinâmicas ({{nome_do_produto}})
- Seleção de grupos destinatários (todos, grupo específico, por tag)
- Agendamento por data e horário
- Fila de mensagens com preview e confirmação antes do envio
- Histórico de mensagens enviadas com status
- Templates de mensagem para cada etapa do lançamento (boas-vindas, aquecimento, oferta, encerramento)

### 4.5 Analytics & Relatórios
- **Membros:** total por grupo, entradas por dia, saídas por dia (churn), crescimento
- **Engajamento:** mensagens enviadas, reações, respostas por período
- **Score de Saúde do Grupo:** índice calculado com base em engajamento e churn
- **Funil de Conversão:** leads captados → entram no grupo → permanecem → compram (via integração)
- **Relatório de Campanha:** PDF exportável com métricas completas para apresentar ao cliente

### 4.6 Gestão de Equipe
- Convite de moderadores por e-mail
- Roles: Admin / Moderador / Visualizador
- Moderador tem acesso apenas aos grupos designados
- Log de atividades da equipe (quem enviou o quê, quando)

### 4.7 Integrações
- **Hotmart Webhook:** identifica compradores e correlaciona com grupo de origem
- **Kiwify Webhook:** idem
- **Zapier/Make:** webhook genérico para integrações customizadas
- **API pública:** para desenvolvedores que querem integrar com sistemas próprios

### 4.8 Configurações & Workspace
- Múltiplos workspaces (uma conta pode ter N workspaces, ex: um por cliente)
- Configuração de timezone por workspace
- Marca personalizada nos relatórios (logo + cores)
- Gerenciamento de plano e faturamento

---

## 5. Fora do Escopo (MVP)

- Integração com WhatsApp Business API (fase 2)
- Chatbot de resposta automática dentro dos grupos (fase 2)
- CRM de leads integrado (fase 3)
- Análise de sentimento com IA (fase 3)
- App mobile nativo (fase 2)

---

## 6. Modelos de Preço

| Plano | Preço | Grupos | Campanhas | Membros da equipe |
|---|---|---|---|---|
| **Starter** | R$ 97/mês | até 10 grupos | 1 campanha ativa | 1 usuário |
| **Pro** | R$ 297/mês | até 50 grupos | 5 campanhas ativas | 5 usuários |
| **Scale** | R$ 697/mês | Ilimitado | Ilimitado | 20 usuários |
| **Agency** | R$ 1.497/mês | Ilimitado | Ilimitado | Ilimitado + multi-workspace |

---

## 7. Métricas de Sucesso

- **Ativação:** % de usuários que criam a primeira campanha em 7 dias
- **Retenção:** % de usuários ativos após 30 e 90 dias
- **NPS:** target > 50
- **Churn mensal:** < 5%
- **ARPU:** R$ 350/mês (meta ano 1)
- **MRR 12 meses:** R$ 150.000

---

## 8. Stack Técnica

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Next.js API Routes / Server Actions
- **Banco de Dados:** Supabase (PostgreSQL + Auth + Realtime)
- **Pagamentos:** Stripe
- **Hospedagem:** Vercel
- **E-mail:** Resend

---

## 9. Roadmap

### Fase 1 — MVP (meses 1-2)
Link Inteligente, Gerenciador de Grupos, Agendador de Mensagens, Analytics básico, Auth

### Fase 2 — Crescimento (meses 3-5)
Integração Hotmart/Kiwify, Gestão de Equipe, Relatórios PDF, Multi-workspace

### Fase 3 — Expansão (meses 6-12)
WhatsApp Business API, IA para análise de engajamento, CRM, App Mobile
