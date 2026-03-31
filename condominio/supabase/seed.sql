-- CondoOS Seed Data — Development Only
-- Run: supabase db reset (applies migrations + seed)

-- ============================================================
-- Condomínio demo
-- ============================================================
insert into condominios (id, nome, cnpj, plano, slug, cidade, estado, cep, endereco, ativo) values
  ('00000000-0000-0000-0000-000000000001', 'Edifício Aurora', '12.345.678/0001-99', 'pro', 'edificio-aurora', 'São Paulo', 'SP', '01310-100', 'Av. Paulista, 1000', true),
  ('00000000-0000-0000-0000-000000000002', 'Residencial Pinheiros', '98.765.432/0001-11', 'essencial', 'residencial-pinheiros', 'São Paulo', 'SP', '05422-010', 'Rua dos Pinheiros, 500', true);

-- ============================================================
-- Usuários (auth.users criados manualmente via Supabase Dashboard)
-- IDs fictícios — use os UUIDs reais do auth.users
-- ============================================================

-- Síndico do Aurora
insert into perfis (id, condominio_id, role, nome, email, telefone, ativo) values
  ('11111111-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'sindico', 'Carlos Oliveira', 'sindico@aurora.com', '11999990001', true),
  ('11111111-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'porteiro', 'José Silva', 'portaria@aurora.com', '11999990002', true),
  ('11111111-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'morador', 'Ana Costa', 'ana.costa@email.com', '11999990003', true),
  ('11111111-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'morador', 'Bruno Santos', 'bruno.santos@email.com', '11999990004', true),
  ('11111111-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'prestador', 'Elétrica Rápida Ltda', 'servicos@eletricarapida.com', '11999990005', true);

-- ============================================================
-- Unidades
-- ============================================================
insert into unidades (id, condominio_id, bloco, numero, tipo, morador_id, inadimplente) values
  ('22222222-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'A', '101', 'residencial', '11111111-0000-0000-0000-000000000003', false),
  ('22222222-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'A', '102', 'residencial', '11111111-0000-0000-0000-000000000004', true),
  ('22222222-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'B', '201', 'residencial', null, false),
  ('22222222-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'B', '202', 'residencial', null, false);

-- ============================================================
-- Áreas Comuns
-- ============================================================
insert into areas_comuns (id, condominio_id, nome, descricao, capacidade, horario_inicio, horario_fim, valor_taxa, ativo) values
  ('33333333-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Salão de Festas', 'Salão completo com cozinha', 80, '10:00', '23:00', 150.00, true),
  ('33333333-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Piscina', 'Piscina adulto e infantil', 30, '08:00', '20:00', 0.00, true),
  ('33333333-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Churrasqueira', 'Churrasqueira coberta com mesa', 20, '10:00', '22:00', 50.00, true);

-- ============================================================
-- Chamados
-- ============================================================
insert into chamados (condominio_id, solicitante_id, titulo, descricao, categoria, status, prioridade, fotos) values
  ('00000000-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003', 'Lâmpada queimada no corredor A', 'A lâmpada do corredor do bloco A está queimada há 3 dias', 'eletrico', 'aberto', 'media', '{}'),
  ('00000000-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000004', 'Vazamento na garagem B2', 'Água pingando do teto na vaga B2', 'hidraulico', 'em_andamento', 'alta', '{}'),
  ('00000000-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003', 'Portão da garagem com defeito', 'O portão está travando ao abrir', 'estrutural', 'aberto', 'urgente', '{}');

-- ============================================================
-- Cobranças
-- ============================================================
insert into cobrancas (condominio_id, unidade_id, descricao, valor, vencimento, status) values
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'Taxa de Condomínio — Março/2026', 650.00, '2026-03-10', 'pago'),
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'Taxa de Condomínio — Abril/2026', 650.00, '2026-04-10', 'pendente'),
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000002', 'Taxa de Condomínio — Fevereiro/2026', 650.00, '2026-02-10', 'vencido'),
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000002', 'Taxa de Condomínio — Março/2026', 650.00, '2026-03-10', 'vencido');

-- ============================================================
-- Comunicados
-- ============================================================
insert into comunicados (condominio_id, autor_id, titulo, conteudo, urgente, destinatarios) values
  ('00000000-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Manutenção do elevador', 'Informamos que o elevador do Bloco A passará por manutenção preventiva na próxima terça-feira, das 8h às 12h.', false, '{"tipo": "todos"}'),
  ('00000000-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'URGENTE: Falta de água programada', 'A Sabesp informou que haverá interrupção no fornecimento de água amanhã das 6h às 18h. Providenciem reserva.', true, '{"tipo": "todos"}');

-- ============================================================
-- Encomendas
-- ============================================================
insert into encomendas (condominio_id, unidade_id, porteiro_id, remetente, descricao, status) values
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', 'Amazon', 'Caixa grande', 'aguardando'),
  ('00000000-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', 'Correios', 'Envelope', 'aguardando');
