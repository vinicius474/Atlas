-- =============================================================
-- FIX: popular profiles, loans, reservations e queue_entries
-- Execute no SQL Editor do Supabase (Dashboard > SQL Editor)
-- Os usuários já existem em auth.users; este script apenas cria
-- os registros dependentes usando o email para resolver os IDs.
-- =============================================================

-- 1. Profiles (JOIN com auth.users por email para obter o UUID real)
INSERT INTO public.profiles (id, nome, email, role, matricula, registro)
SELECT
  u.id,
  d.nome,
  u.email,
  d.role::public.user_role,
  d.matricula,
  d.registro
FROM auth.users u
JOIN (VALUES
  ('aluno@campus.com',       'João Silva',     'aluno',       '2026001', NULL::text),
  ('funcionario@campus.com', 'Maria Oliveira', 'funcionario', NULL::text, 'BIB001'),
  ('ana@campus.com',         'Ana Santos',     'aluno',       '2026002', NULL::text),
  ('pedro@campus.com',       'Pedro Lima',     'aluno',       '2026003', NULL::text),
  ('carla@campus.com',       'Carla Mendes',   'aluno',       '2026004', NULL::text),
  ('rafael@campus.com',      'Rafael Costa',   'aluno',       '2026005', NULL::text)
) AS d(email, nome, role, matricula, registro) ON LOWER(u.email) = LOWER(d.email)
ON CONFLICT (id) DO UPDATE SET
  nome       = EXCLUDED.nome,
  email      = EXCLUDED.email,
  role       = EXCLUDED.role,
  matricula  = EXCLUDED.matricula,
  registro   = EXCLUDED.registro,
  updated_at = NOW();

-- 2. Loans (referencia profiles por email, books por codigo)
INSERT INTO public.loans
  (id, user_id, book_id, data_retirada, data_prevista_devolucao, data_devolucao, status)
SELECT
  l.lid,
  p.id,
  b.id,
  l.dr,
  l.dpd,
  l.dd,
  l.st::public.loan_status
FROM (VALUES
  ('00000000-0001-0000-0000-000000000001'::uuid, 'aluno@campus.com',  'PG-001',  '2026-05-20'::date, '2026-06-03'::date, NULL::date,         'atrasado'),
  ('00000000-0001-0000-0000-000000000002'::uuid, 'ana@campus.com',    'PG-002',  '2026-06-01'::date, '2026-06-15'::date, NULL::date,         'em_andamento'),
  ('00000000-0001-0000-0000-000000000003'::uuid, 'pedro@campus.com',  'COM-001', '2026-05-25'::date, '2026-06-08'::date, NULL::date,         'atrasado'),
  ('00000000-0001-0000-0000-000000000004'::uuid, 'carla@campus.com',  'ES-002',  '2026-06-05'::date, '2026-06-19'::date, NULL::date,         'em_andamento'),
  ('00000000-0001-0000-0000-000000000005'::uuid, 'aluno@campus.com',  'MAT-001', '2026-04-10'::date, '2026-04-24'::date, '2026-04-22'::date, 'finalizado'),
  ('00000000-0001-0000-0000-000000000006'::uuid, 'rafael@campus.com', 'ES-002',  '2026-05-15'::date, '2026-05-29'::date, '2026-05-28'::date, 'finalizado'),
  ('00000000-0001-0000-0000-000000000007'::uuid, 'rafael@campus.com', 'PG-001',  '2026-06-01'::date, '2026-06-15'::date, NULL::date,         'em_andamento')
) AS l(lid, email, codigo, dr, dpd, dd, st)
JOIN public.profiles p ON LOWER(p.email) = LOWER(l.email)
JOIN public.books    b ON b.codigo = l.codigo
ON CONFLICT DO NOTHING;

-- 3. Reservations
INSERT INTO public.reservations
  (id, user_id, book_id, data_reserva, prazo_retirada, status)
SELECT
  r.rid,
  p.id,
  b.id,
  r.dr,
  r.pr,
  r.st::public.reservation_status
FROM (VALUES
  ('00000010-0000-0000-0000-000000000001'::uuid, 'aluno@campus.com', 'ES-001',  '2026-06-08'::date, '2026-06-10'::date, 'ativa'),
  ('00000010-0000-0000-0000-000000000002'::uuid, 'ana@campus.com',   'ADM-001', '2026-06-07'::date, '2026-06-09'::date, 'ativa'),
  ('00000010-0000-0000-0000-000000000003'::uuid, 'pedro@campus.com', 'TEC-001', '2026-05-30'::date, '2026-06-01'::date, 'expirada'),
  ('00000010-0000-0000-0000-000000000004'::uuid, 'aluno@campus.com', 'HIS-001', '2026-04-20'::date, '2026-04-22'::date, 'concluida'),
  ('00000010-0000-0000-0000-000000000005'::uuid, 'carla@campus.com', 'BD-001',  '2026-05-10'::date, '2026-05-12'::date, 'cancelada')
) AS r(rid, email, codigo, dr, pr, st)
JOIN public.profiles p ON LOWER(p.email) = LOWER(r.email)
JOIN public.books    b ON b.codigo = r.codigo
ON CONFLICT DO NOTHING;

-- 4. Queue entries
INSERT INTO public.queue_entries
  (id, user_id, book_id, data_entrada, posicao, notificado)
SELECT
  q.qid,
  p.id,
  b.id,
  q.de,
  q.pos,
  q.notif
-- Regras aplicadas:
-- • Ninguém pode estar na fila de um livro que já tem emprestado
-- • João Silva removido da fila PG-001 (já tem o livro); substituído por Ana Santos
-- • Ana Santos removida da fila PG-002 (já tem o livro); PG-002 tem 4 cópias disponíveis
-- • Carla Mendes removida da fila ES-002 (já tem o livro, retirou via notificação)
-- • Rafael Costa promovido a pos 1 em ES-002 com notificado=true (cópia disponível para retirada)
FROM (VALUES
  ('00001000-0000-0000-0000-000000000001'::uuid, 'ana@campus.com',    'PG-001', '2026-06-01'::date, 1, false),
  ('00001000-0000-0000-0000-000000000002'::uuid, 'pedro@campus.com',  'PG-001', '2026-06-03'::date, 2, false),
  ('00001000-0000-0000-0000-000000000004'::uuid, 'rafael@campus.com', 'ES-002', '2026-06-04'::date, 1, true)
) AS q(qid, email, codigo, de, pos, notif)
JOIN public.profiles p ON LOWER(p.email) = LOWER(q.email)
JOIN public.books    b ON b.codigo = q.codigo
ON CONFLICT DO NOTHING;

-- Verificação final
SELECT
  (SELECT COUNT(*) FROM public.profiles)     AS profiles,
  (SELECT COUNT(*) FROM public.loans)        AS loans,
  (SELECT COUNT(*) FROM public.reservations) AS reservations,
  (SELECT COUNT(*) FROM public.queue_entries) AS queue_entries;
