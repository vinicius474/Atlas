-- =============================================================
-- PATCH: Corrigir inconsistências nos dados de seed
-- Execute no SQL Editor do Supabase (Dashboard > SQL Editor)
-- =============================================================

-- =====================================================
-- 1. LIVROS: Corrigir quantidade_disponivel e status
-- =====================================================

-- ES-001 (Engenharia de Software Moderna): tem reserva ativa de João Silva → status 'reservado'
UPDATE public.books SET status = 'reservado'
WHERE codigo = 'ES-001';

-- ADM-001 (Introdução à Administração): 3 cópias, 0 empréstimos, 1 reserva ativa
-- disponivel deve ser 2 (3 total − 1 reservada = 2 livres para empréstimo)
UPDATE public.books SET quantidade_disponivel = 2
WHERE codigo = 'ADM-001';

-- PG-002 (Algoritmos): 5 cópias, apenas 1 empréstimo ativo → 4 disponíveis
UPDATE public.books SET quantidade_disponivel = 4, status = 'disponivel'
WHERE codigo = 'PG-002';

-- COM-001 (Comunicação Empresarial): 3 cópias, 1 empréstimo ativo → 2 disponíveis
UPDATE public.books SET quantidade_disponivel = 2, status = 'disponivel'
WHERE codigo = 'COM-001';

-- ES-002 (Padrões de Projeto): 2 cópias, 1 ativa (Carla), 1 devolvida (Rafael 28/05) → 1 disponível
-- (Rafael está notificado e aguardando retirada)
UPDATE public.books SET quantidade_disponivel = 1, status = 'disponivel'
WHERE codigo = 'ES-002';

-- =====================================================
-- 2. EMPRÉSTIMOS: Adicionar 2ª cópia do Código Limpo
--    para Rafael Costa (total=2, disponivel=0 exige 2 empréstimos ativos)
-- =====================================================
INSERT INTO public.loans (user_id, book_id, data_retirada, data_prevista_devolucao, data_devolucao, status)
SELECT p.id, b.id, '2026-06-01', '2026-06-15', NULL, 'em_andamento'
FROM public.profiles p, public.books b
WHERE p.email = 'rafael@campus.com' AND b.codigo = 'PG-001'
  AND NOT EXISTS (
    SELECT 1 FROM public.loans l2
    WHERE l2.user_id = p.id AND l2.book_id = b.id
      AND l2.status IN ('em_andamento', 'atrasado')
  );

-- =====================================================
-- 3. FILA DE ESPERA: Remover entradas inválidas
--    (usuário na fila e com empréstimo ativo do mesmo livro)
-- =====================================================

-- João Silva tinha Código Limpo emprestado E estava na fila do mesmo livro
DELETE FROM public.queue_entries qe
USING public.profiles p, public.books b
WHERE qe.user_id = p.id AND qe.book_id = b.id
  AND p.email = 'aluno@campus.com' AND b.codigo = 'PG-001';

-- Ana Santos tinha Algoritmos emprestado E estava na fila do mesmo livro
DELETE FROM public.queue_entries qe
USING public.profiles p, public.books b
WHERE qe.user_id = p.id AND qe.book_id = b.id
  AND p.email = 'ana@campus.com' AND b.codigo = 'PG-002';

-- Carla Mendes tinha Padrões de Projeto emprestado E estava na fila do mesmo livro
-- (ela pegou o livro via notificação da fila; a entrada dela deve ser removida)
DELETE FROM public.queue_entries qe
USING public.profiles p, public.books b
WHERE qe.user_id = p.id AND qe.book_id = b.id
  AND p.email = 'carla@campus.com' AND b.codigo = 'ES-002';

-- =====================================================
-- 4. FILA DE ESPERA: Inserir/atualizar entradas corretas
-- =====================================================

-- Ana Santos entra na fila do Código Limpo (pos 1) — substituindo João Silva
INSERT INTO public.queue_entries (user_id, book_id, data_entrada, posicao, notificado)
SELECT p.id, b.id, '2026-06-01', 1, false
FROM public.profiles p, public.books b
WHERE p.email = 'ana@campus.com' AND b.codigo = 'PG-001'
  AND NOT EXISTS (
    SELECT 1 FROM public.queue_entries qe2
    WHERE qe2.user_id = p.id AND qe2.book_id = b.id
  );

-- Pedro Lima: garantir posição 2 para Código Limpo
UPDATE public.queue_entries qe SET posicao = 2
FROM public.profiles p, public.books b
WHERE qe.user_id = p.id AND qe.book_id = b.id
  AND p.email = 'pedro@campus.com' AND b.codigo = 'PG-001';

-- Rafael Costa: promover para posição 1 em Padrões de Projeto + marcar como notificado
-- (1 cópia disponível foi devolvida por ele mesmo em 28/05; aguardando retirada de nova cópia)
UPDATE public.queue_entries qe SET posicao = 1, notificado = true
FROM public.profiles p, public.books b
WHERE qe.user_id = p.id AND qe.book_id = b.id
  AND p.email = 'rafael@campus.com' AND b.codigo = 'ES-002';

-- =====================================================
-- Verificação final — resultado esperado:
--   emprestimos_ativos: 4 (João/PG-001, Ana/PG-002, Pedro/COM-001, Carla/ES-002, Rafael/PG-001 = 5 incluindo novo)
--   reservas_ativas:    2 (João/ES-001, Ana/ADM-001)
--   fila_total:         3 (Ana→PG-001 pos1, Pedro→PG-001 pos2, Rafael→ES-002 pos1)
-- =====================================================
SELECT
  (SELECT COUNT(*) FROM public.loans WHERE status IN ('em_andamento','atrasado'))       AS emprestimos_ativos,
  (SELECT COUNT(*) FROM public.reservations WHERE status = 'ativa')                      AS reservas_ativas,
  (SELECT COUNT(*) FROM public.queue_entries)                                            AS fila_total;
