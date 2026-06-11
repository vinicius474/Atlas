-- ================================================================
-- BIBLIOTECA DIGITAL - ATLAS
-- Script de Migração para Supabase PostgreSQL
-- Execute no SQL Editor do painel do Supabase
-- ================================================================

-- STEP 1: EXTENSÕES
-- ================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- STEP 2: TIPOS ENUM
-- ================================================================
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('aluno', 'funcionario');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE book_status AS ENUM ('disponivel', 'emprestado', 'reservado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE book_category AS ENUM (
  'Tecnologia', 'Engenharia de Software', 'Administração', 'Matemática',
  'Literatura', 'História', 'Comunicação', 'Design', 'Banco de Dados', 'Programação'
); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE loan_status AS ENUM ('em_andamento', 'atrasado', 'finalizado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE reservation_status AS ENUM ('ativa', 'expirada', 'concluida', 'cancelada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- STEP 3: TABELAS
-- ================================================================

-- Perfis de usuários (estende auth.users do Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome        TEXT        NOT NULL,
  email       TEXT        NOT NULL,
  role        user_role   NOT NULL DEFAULT 'aluno',
  matricula   TEXT,
  registro    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_aluno_tem_matricula      CHECK (role <> 'aluno'       OR matricula IS NOT NULL),
  CONSTRAINT chk_funcionario_tem_registro CHECK (role <> 'funcionario' OR registro  IS NOT NULL),
  CONSTRAINT unq_matricula UNIQUE (matricula),
  CONSTRAINT unq_registro  UNIQUE (registro),
  CONSTRAINT unq_email     UNIQUE (email)
);

-- Livros do acervo
CREATE TABLE IF NOT EXISTS public.books (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo                TEXT          NOT NULL,
  autor                 TEXT          NOT NULL,
  categoria             book_category NOT NULL,
  codigo                TEXT          NOT NULL,
  descricao             TEXT,
  quantidade_total      INTEGER       NOT NULL CHECK (quantidade_total > 0),
  quantidade_disponivel INTEGER       NOT NULL CHECK (quantidade_disponivel >= 0),
  status                book_status   NOT NULL DEFAULT 'disponivel',
  localizacao           TEXT          NOT NULL,
  capa                  TEXT,
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT unq_codigo     UNIQUE (codigo),
  CONSTRAINT chk_qtd_valida CHECK (quantidade_disponivel <= quantidade_total)
);

-- Empréstimos
CREATE TABLE IF NOT EXISTS public.loans (
  id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID        NOT NULL REFERENCES public.profiles(id),
  book_id                 UUID        NOT NULL REFERENCES public.books(id),
  data_retirada           DATE        NOT NULL DEFAULT CURRENT_DATE,
  data_prevista_devolucao DATE        NOT NULL,
  data_devolucao          DATE,
  status                  loan_status NOT NULL DEFAULT 'em_andamento',
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_prazo_apos_retirada     CHECK (data_prevista_devolucao > data_retirada),
  CONSTRAINT chk_devolucao_apos_retirada CHECK (data_devolucao IS NULL OR data_devolucao >= data_retirada)
);

-- Reservas
CREATE TABLE IF NOT EXISTS public.reservations (
  id             UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID               NOT NULL REFERENCES public.profiles(id),
  book_id        UUID               NOT NULL REFERENCES public.books(id),
  data_reserva   DATE               NOT NULL DEFAULT CURRENT_DATE,
  prazo_retirada DATE               NOT NULL,
  status         reservation_status NOT NULL DEFAULT 'ativa',
  created_at     TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_prazo_apos_reserva CHECK (prazo_retirada > data_reserva)
);

-- Fila de espera
CREATE TABLE IF NOT EXISTS public.queue_entries (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES public.profiles(id),
  book_id      UUID        NOT NULL REFERENCES public.books(id),
  data_entrada DATE        NOT NULL DEFAULT CURRENT_DATE,
  posicao      INTEGER     NOT NULL CHECK (posicao > 0),
  notificado   BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unq_user_book_fila UNIQUE (user_id, book_id)
);

-- STEP 4: ÍNDICES
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_loans_user_id        ON public.loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_book_id        ON public.loans(book_id);
CREATE INDEX IF NOT EXISTS idx_loans_status         ON public.loans(status);
CREATE INDEX IF NOT EXISTS idx_reservations_user_id ON public.reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_reservations_book_id ON public.reservations(book_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status  ON public.reservations(status);
CREATE INDEX IF NOT EXISTS idx_queue_book_posicao   ON public.queue_entries(book_id, posicao);
CREATE INDEX IF NOT EXISTS idx_queue_user_id        ON public.queue_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_books_categoria      ON public.books(categoria);
CREATE INDEX IF NOT EXISTS idx_books_status         ON public.books(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role        ON public.profiles(role);

-- Garante no máximo 1 reserva ativa por usuário/livro
CREATE UNIQUE INDEX IF NOT EXISTS idx_unq_reserva_ativa
  ON public.reservations(user_id, book_id)
  WHERE status = 'ativa';

-- STEP 5: TRIGGERS E FUNÇÕES AUXILIARES
-- ================================================================

-- Atualizar updated_at automaticamente em qualquer UPDATE
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at     ON public.profiles;
DROP TRIGGER IF EXISTS trg_books_updated_at        ON public.books;
DROP TRIGGER IF EXISTS trg_loans_updated_at        ON public.loans;
DROP TRIGGER IF EXISTS trg_reservations_updated_at ON public.reservations;
DROP TRIGGER IF EXISTS trg_queue_updated_at        ON public.queue_entries;

CREATE TRIGGER trg_profiles_updated_at     BEFORE UPDATE ON public.profiles     FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_books_updated_at        BEFORE UPDATE ON public.books        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_loans_updated_at        BEFORE UPDATE ON public.loans        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_reservations_updated_at BEFORE UPDATE ON public.reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_queue_updated_at        BEFORE UPDATE ON public.queue_entries FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Criar perfil automaticamente ao registrar novo usuário no Supabase Auth
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email, role, matricula, registro)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'aluno'),
    NEW.raw_user_meta_data->>'matricula',
    NEW.raw_user_meta_data->>'registro'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Função auxiliar para obter o role do usuário autenticado (usada internamente em RLS)
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Atualizar status de empréstimos vencidos para 'atrasado'
-- Chamada automaticamente pelo frontend ao carregar dados
CREATE OR REPLACE FUNCTION refresh_loan_statuses()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.loans
  SET    status = 'atrasado'
  WHERE  status = 'em_andamento'
    AND  data_prevista_devolucao < CURRENT_DATE;
END;
$$;

-- STEP 6: FUNÇÕES DE NEGÓCIO (chamadas via RPC do frontend)
-- Todas as operações que tocam múltiplas tabelas são atômicas via transação PL/pgSQL
-- ================================================================

-- Reservar livro (aluno autenticado usa auth.uid() internamente)
CREATE OR REPLACE FUNCTION reservar_livro(p_book_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_book   public.books%ROWTYPE;
  v_uid    UUID := auth.uid();
  v_new_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Usuário não autenticado.');
  END IF;

  SELECT * INTO v_book FROM public.books WHERE id = p_book_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Livro não encontrado.');
  END IF;
  IF v_book.quantidade_disponivel <= 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Nenhum exemplar disponível.');
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.reservations
    WHERE user_id = v_uid AND book_id = p_book_id AND status = 'ativa'
  ) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Você já possui uma reserva ativa para este livro.');
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.loans
    WHERE user_id = v_uid AND book_id = p_book_id AND status IN ('em_andamento', 'atrasado')
  ) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Você já está com este livro emprestado.');
  END IF;

  INSERT INTO public.reservations (user_id, book_id, data_reserva, prazo_retirada)
  VALUES (v_uid, p_book_id, CURRENT_DATE, CURRENT_DATE + INTERVAL '2 days')
  RETURNING id INTO v_new_id;

  UPDATE public.books
  SET quantidade_disponivel = quantidade_disponivel - 1,
      status = CASE WHEN quantidade_disponivel - 1 = 0 THEN 'reservado'::book_status ELSE status END,
      updated_at = NOW()
  WHERE id = p_book_id;

  RETURN jsonb_build_object('success', true, 'message', 'Reserva realizada com sucesso!', 'id', v_new_id);
END;
$$;

-- Entrar na fila de espera (aluno autenticado)
CREATE OR REPLACE FUNCTION entrar_na_fila(p_book_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_uid     UUID    := auth.uid();
  v_posicao INTEGER;
  v_new_id  UUID;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Usuário não autenticado.');
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.queue_entries WHERE user_id = v_uid AND book_id = p_book_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Você já está na fila de espera para este livro.');
  END IF;

  SELECT COALESCE(MAX(posicao), 0) + 1 INTO v_posicao
  FROM   public.queue_entries WHERE book_id = p_book_id;

  INSERT INTO public.queue_entries (user_id, book_id, data_entrada, posicao)
  VALUES (v_uid, p_book_id, CURRENT_DATE, v_posicao)
  RETURNING id INTO v_new_id;

  RETURN jsonb_build_object('success', true, 'message', 'Você entrou na fila de espera!', 'posicao', v_posicao, 'id', v_new_id);
END;
$$;

-- Registrar empréstimo (funcionário)
CREATE OR REPLACE FUNCTION registrar_emprestimo(p_user_id UUID, p_book_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_book        public.books%ROWTYPE;
  v_reservation public.reservations%ROWTYPE;
  v_new_id      UUID;
BEGIN
  SELECT * INTO v_book FROM public.books WHERE id = p_book_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Livro não encontrado.');
  END IF;

  SELECT * INTO v_reservation
  FROM   public.reservations
  WHERE  user_id = p_user_id AND book_id = p_book_id AND status = 'ativa'
  LIMIT  1;

  IF v_reservation.id IS NULL AND v_book.quantidade_disponivel <= 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Sem exemplares disponíveis e sem reserva ativa.');
  END IF;

  INSERT INTO public.loans (user_id, book_id, data_retirada, data_prevista_devolucao)
  VALUES (p_user_id, p_book_id, CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days')
  RETURNING id INTO v_new_id;

  IF v_reservation.id IS NOT NULL THEN
    UPDATE public.reservations SET status = 'concluida', updated_at = NOW()
    WHERE id = v_reservation.id;
  ELSE
    UPDATE public.books
    SET quantidade_disponivel = quantidade_disponivel - 1,
        status = CASE WHEN quantidade_disponivel - 1 = 0 THEN 'emprestado'::book_status ELSE status END,
        updated_at = NOW()
    WHERE id = p_book_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'message', 'Empréstimo registrado com sucesso!', 'id', v_new_id);
END;
$$;

-- Registrar devolução (funcionário)
CREATE OR REPLACE FUNCTION registrar_devolucao(p_loan_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_loan      public.loans%ROWTYPE;
  v_has_queue BOOLEAN;
BEGIN
  SELECT * INTO v_loan FROM public.loans WHERE id = p_loan_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Empréstimo não encontrado.');
  END IF;
  IF v_loan.status = 'finalizado' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Este empréstimo já foi finalizado.');
  END IF;

  UPDATE public.loans
  SET status = 'finalizado', data_devolucao = CURRENT_DATE, updated_at = NOW()
  WHERE id = p_loan_id;

  UPDATE public.books
  SET quantidade_disponivel = quantidade_disponivel + 1,
      status = 'disponivel'::book_status,
      updated_at = NOW()
  WHERE id = v_loan.book_id;

  SELECT EXISTS (
    SELECT 1 FROM public.queue_entries WHERE book_id = v_loan.book_id AND NOT notificado
  ) INTO v_has_queue;

  RETURN jsonb_build_object(
    'success', true,
    'message', CASE WHEN v_has_queue
      THEN 'Devolução registrada. Próximo usuário da fila pode ser notificado.'
      ELSE 'Devolução registrada com sucesso.'
    END,
    'has_queue', v_has_queue
  );
END;
$$;

-- Cancelar reserva (aluno cancela a própria; funcionário cancela qualquer)
CREATE OR REPLACE FUNCTION cancelar_reserva(p_reservation_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_res  public.reservations%ROWTYPE;
  v_role user_role;
BEGIN
  SELECT role INTO v_role FROM public.profiles WHERE id = auth.uid();

  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Reserva não encontrada.');
  END IF;
  IF v_role = 'aluno' AND v_res.user_id <> auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Sem permissão para cancelar esta reserva.');
  END IF;

  UPDATE public.reservations SET status = 'cancelada', updated_at = NOW()
  WHERE id = p_reservation_id;

  UPDATE public.books
  SET quantidade_disponivel = quantidade_disponivel + 1,
      status = 'disponivel'::book_status,
      updated_at = NOW()
  WHERE id = v_res.book_id;

  RETURN jsonb_build_object('success', true, 'message', 'Reserva cancelada com sucesso.');
END;
$$;

-- Expirar reserva (funcionário)
CREATE OR REPLACE FUNCTION expirar_reserva(p_reservation_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_res public.reservations%ROWTYPE;
BEGIN
  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Reserva não encontrada.');
  END IF;

  UPDATE public.reservations SET status = 'expirada', updated_at = NOW()
  WHERE id = p_reservation_id;

  UPDATE public.books
  SET quantidade_disponivel = quantidade_disponivel + 1,
      status = 'disponivel'::book_status,
      updated_at = NOW()
  WHERE id = v_res.book_id;

  RETURN jsonb_build_object('success', true, 'message', 'Reserva marcada como expirada.');
END;
$$;

-- Confirmar retirada (funcionário — converte reserva ativa em empréstimo)
CREATE OR REPLACE FUNCTION confirmar_retirada(p_reservation_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_res public.reservations%ROWTYPE;
BEGIN
  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Reserva não encontrada.');
  END IF;
  RETURN registrar_emprestimo(v_res.user_id, v_res.book_id);
END;
$$;

-- Remover da fila e reordenar posições dos demais
CREATE OR REPLACE FUNCTION remover_da_fila(p_queue_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_entry public.queue_entries%ROWTYPE;
BEGIN
  SELECT * INTO v_entry FROM public.queue_entries WHERE id = p_queue_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Entrada na fila não encontrada.');
  END IF;

  DELETE FROM public.queue_entries WHERE id = p_queue_id;

  UPDATE public.queue_entries
  SET posicao = posicao - 1, updated_at = NOW()
  WHERE book_id = v_entry.book_id AND posicao > v_entry.posicao;

  RETURN jsonb_build_object('success', true, 'message', 'Removido da fila com sucesso.');
END;
$$;

-- Marcar próximo da fila como notificado
CREATE OR REPLACE FUNCTION notificar_proximo_na_fila(p_book_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_next public.queue_entries%ROWTYPE;
BEGIN
  SELECT * INTO v_next
  FROM   public.queue_entries
  WHERE  book_id = p_book_id AND NOT notificado AND posicao = 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Nenhum usuário para notificar na fila.');
  END IF;

  UPDATE public.queue_entries
  SET notificado = true, updated_at = NOW()
  WHERE id = v_next.id;

  RETURN jsonb_build_object('success', true, 'message', 'Próximo usuário marcado como notificado.');
END;
$$;

-- STEP 7: ROW LEVEL SECURITY (RLS)
-- ================================================================

ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;

-- Remover policies antigas antes de criar
DROP POLICY IF EXISTS "profiles_select"       ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own"   ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own"   ON public.profiles;
DROP POLICY IF EXISTS "books_select_public"   ON public.books;
DROP POLICY IF EXISTS "books_insert_func"     ON public.books;
DROP POLICY IF EXISTS "books_update_func"     ON public.books;
DROP POLICY IF EXISTS "books_delete_func"     ON public.books;
DROP POLICY IF EXISTS "loans_select_func"     ON public.loans;
DROP POLICY IF EXISTS "loans_select_own"      ON public.loans;
DROP POLICY IF EXISTS "res_select_func"       ON public.reservations;
DROP POLICY IF EXISTS "res_select_own"        ON public.reservations;
DROP POLICY IF EXISTS "queue_select_func"     ON public.queue_entries;
DROP POLICY IF EXISTS "queue_select_own"      ON public.queue_entries;

-- profiles: usuários autenticados veem todos; só atualizam o próprio
CREATE POLICY "profiles_select"
  ON public.profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- books: leitura pública (catálogo sem login); escrita só para funcionários
CREATE POLICY "books_select_public"
  ON public.books FOR SELECT USING (true);

CREATE POLICY "books_insert_func"
  ON public.books FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'funcionario');

CREATE POLICY "books_update_func"
  ON public.books FOR UPDATE TO authenticated
  USING (get_my_role() = 'funcionario')
  WITH CHECK (get_my_role() = 'funcionario');

CREATE POLICY "books_delete_func"
  ON public.books FOR DELETE TO authenticated
  USING (get_my_role() = 'funcionario');

-- loans: funcionário vê todos; aluno vê só os próprios
CREATE POLICY "loans_select_func"
  ON public.loans FOR SELECT TO authenticated
  USING (get_my_role() = 'funcionario');

CREATE POLICY "loans_select_own"
  ON public.loans FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- reservations: funcionário vê todas; aluno vê só as próprias
CREATE POLICY "res_select_func"
  ON public.reservations FOR SELECT TO authenticated
  USING (get_my_role() = 'funcionario');

CREATE POLICY "res_select_own"
  ON public.reservations FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- queue_entries: funcionário vê todas; aluno vê só as próprias
CREATE POLICY "queue_select_func"
  ON public.queue_entries FOR SELECT TO authenticated
  USING (get_my_role() = 'funcionario');

CREATE POLICY "queue_select_own"
  ON public.queue_entries FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- STEP 8: DADOS INICIAIS (SEED)
-- Desabilitar trigger para inserção direta dos dados de migração
-- ================================================================

ALTER TABLE auth.users DISABLE TRIGGER trg_on_auth_user_created;

-- ---- USUÁRIOS (auth.users) ----
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  is_super_admin, confirmation_token, recovery_token,
  email_change_token_new, email_change
) VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'aluno@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"João Silva","role":"aluno","matricula":"2026001"}',
    false, '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'funcionario@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"Maria Oliveira","role":"funcionario","registro":"BIB001"}',
    false, '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'ana@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"Ana Santos","role":"aluno","matricula":"2026002"}',
    false, '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'pedro@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"Pedro Lima","role":"aluno","matricula":"2026003"}',
    false, '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'carla@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"Carla Mendes","role":"aluno","matricula":"2026004"}',
    false, '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'rafael@campus.com', crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nome":"Rafael Costa","role":"aluno","matricula":"2026005"}',
    false, '', '', '', ''
  )
ON CONFLICT (id) DO NOTHING;

-- ---- IDENTIDADES DE AUTENTICAÇÃO (necessário para login email/senha funcionar) ----
INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'aluno@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000001","email":"aluno@campus.com"}', 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000002', 'funcionario@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000002","email":"funcionario@campus.com"}', 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000003', 'ana@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000003","email":"ana@campus.com"}', 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000004', 'pedro@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000004","email":"pedro@campus.com"}', 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000005', 'carla@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000005","email":"carla@campus.com"}', 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), '00000000-0000-0000-0000-000000000006', 'rafael@campus.com',
   '{"sub":"00000000-0000-0000-0000-000000000006","email":"rafael@campus.com"}', 'email', NOW(), NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Reabilitar trigger para novos usuários
ALTER TABLE auth.users ENABLE TRIGGER trg_on_auth_user_created;

-- ---- PERFIS ----
INSERT INTO public.profiles (id, nome, email, role, matricula, registro)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'João Silva',     'aluno@campus.com',       'aluno',       '2026001', NULL),
  ('00000000-0000-0000-0000-000000000002', 'Maria Oliveira', 'funcionario@campus.com', 'funcionario', NULL,      'BIB001'),
  ('00000000-0000-0000-0000-000000000003', 'Ana Santos',     'ana@campus.com',         'aluno',       '2026002', NULL),
  ('00000000-0000-0000-0000-000000000004', 'Pedro Lima',     'pedro@campus.com',       'aluno',       '2026003', NULL),
  ('00000000-0000-0000-0000-000000000005', 'Carla Mendes',   'carla@campus.com',       'aluno',       '2026004', NULL),
  ('00000000-0000-0000-0000-000000000006', 'Rafael Costa',   'rafael@campus.com',      'aluno',       '2026005', NULL)
ON CONFLICT (id) DO NOTHING;

-- ---- LIVROS (12 títulos do acervo original) ----
INSERT INTO public.books (id, titulo, autor, categoria, codigo, descricao, quantidade_total, quantidade_disponivel, status, localizacao)
VALUES
  ('00000000-0000-0001-0000-000000000001',
   'Engenharia de Software Moderna', 'Ian Sommerville', 'Engenharia de Software', 'ES-001',
   'Um guia completo sobre os princípios e práticas da engenharia de software moderna, cobrindo desde requisitos até testes e manutenção de sistemas.',
   3, 2, 'reservado', 'Estante A1 - Prateleira 2'),
  ('00000000-0000-0001-0000-000000000002',
   'Código Limpo', 'Robert C. Martin', 'Programação', 'PG-001',
   'Um manual de boas práticas para desenvolvimento de software, ensinando técnicas para escrever código legível, manutenível e de alta qualidade.',
   2, 0, 'emprestado', 'Estante B2 - Prateleira 1'),
  ('00000000-0000-0001-0000-000000000003',
   'Banco de Dados: Projeto e Implementação', 'Carlos Heuser', 'Banco de Dados', 'BD-001',
   'Obra referência em modelagem e implementação de bancos de dados relacionais, com exemplos práticos e teoria sólida sobre SQL e normalização.',
   4, 2, 'disponivel', 'Estante C3 - Prateleira 1'),
  ('00000000-0000-0001-0000-000000000004',
   'Introdução à Administração', 'Idalberto Chiavenato', 'Administração', 'ADM-001',
   'Obra clássica que apresenta os fundamentos da administração, teorias organizacionais e práticas de gestão empresarial.',
   3, 2, 'reservado', 'Estante D4 - Prateleira 3'),
  ('00000000-0000-0001-0000-000000000005',
   'Design Centrado no Usuário', 'Don Norman', 'Design', 'DES-001',
   'Explora os princípios fundamentais do design centrado no ser humano, com foco em usabilidade, experiência do usuário e psicologia do design.',
   4, 4, 'disponivel', 'Estante E1 - Prateleira 2'),
  ('00000000-0000-0001-0000-000000000006',
   'Algoritmos e Lógica de Programação', 'Benedito Melo', 'Programação', 'PG-002',
   'Introdução ao pensamento algorítmico e lógica de programação, ideal para iniciantes que desejam aprender a estruturar soluções computacionais.',
   5, 4, 'disponivel', 'Estante B1 - Prateleira 3'),
  ('00000000-0000-0001-0000-000000000007',
   'Inteligência Artificial: Uma Abordagem Moderna', 'Stuart Russell', 'Tecnologia', 'TEC-001',
   'O livro mais completo sobre inteligência artificial, cobrindo agentes, busca, lógica, aprendizado de máquina, redes neurais e muito mais.',
   2, 1, 'disponivel', 'Estante A3 - Prateleira 1'),
  ('00000000-0000-0001-0000-000000000008',
   'Cálculo: Volume 1', 'James Stewart', 'Matemática', 'MAT-001',
   'Obra fundamental para o estudo do cálculo diferencial e integral, com explicações claras e numerosos exercícios resolvidos.',
   6, 3, 'disponivel', 'Estante F2 - Prateleira 1'),
  ('00000000-0000-0001-0000-000000000009',
   'Comunicação Empresarial', 'Vera Lucia Rodrigues', 'Comunicação', 'COM-001',
   'Aborda as principais técnicas e estratégias de comunicação no ambiente corporativo, incluindo redação profissional e apresentações.',
   3, 2, 'disponivel', 'Estante G1 - Prateleira 2'),
  ('00000000-0000-0001-0000-000000000010',
   'História do Brasil', 'Boris Fausto', 'História', 'HIS-001',
   'Uma análise aprofundada da história brasileira desde o período colonial até os dias atuais, com base em fontes primárias e análise crítica.',
   4, 2, 'disponivel', 'Estante H3 - Prateleira 1'),
  ('00000000-0000-0001-0000-000000000011',
   'Padrões de Projeto', 'Gang of Four', 'Engenharia de Software', 'ES-002',
   'O livro definitivo sobre design patterns, apresentando 23 padrões de projeto orientado a objetos que resolvem problemas recorrentes de software.',
   2, 1, 'disponivel', 'Estante A2 - Prateleira 3'),
  ('00000000-0000-0001-0000-000000000012',
   'Estruturas de Dados e Algoritmos', 'Thomas H. Cormen', 'Programação', 'PG-003',
   'Referência mundial em algoritmos e estruturas de dados, com análise de complexidade e implementações detalhadas.',
   3, 1, 'disponivel', 'Estante B3 - Prateleira 2')
ON CONFLICT (id) DO NOTHING;

-- ---- EMPRÉSTIMOS (7 registros) ----
INSERT INTO public.loans (id, user_id, book_id, data_retirada, data_prevista_devolucao, data_devolucao, status)
VALUES
  -- João Silva: Código Limpo (atrasado desde 03/06)
  ('00000000-0001-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000001', '00000000-0000-0001-0000-000000000002',
   '2026-05-20', '2026-06-03', NULL, 'atrasado'),
  -- Ana Santos: Algoritmos (em andamento)
  ('00000000-0001-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003', '00000000-0000-0001-0000-000000000006',
   '2026-06-01', '2026-06-15', NULL, 'em_andamento'),
  -- Pedro Lima: Comunicação Empresarial (atrasado desde 08/06)
  ('00000000-0001-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000004', '00000000-0000-0001-0000-000000000009',
   '2026-05-25', '2026-06-08', NULL, 'atrasado'),
  -- Carla Mendes: Padrões de Projeto (em andamento)
  ('00000000-0001-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000005', '00000000-0000-0001-0000-000000000011',
   '2026-06-05', '2026-06-19', NULL, 'em_andamento'),
  -- João Silva: Cálculo Vol. 1 (devolvido em 22/04 — finalizado)
  ('00000000-0001-0000-0000-000000000005',
   '00000000-0000-0000-0000-000000000001', '00000000-0000-0001-0000-000000000008',
   '2026-04-10', '2026-04-24', '2026-04-22', 'finalizado'),
  -- Rafael Costa: Padrões de Projeto (devolvido em 28/05 — finalizado)
  ('00000000-0001-0000-0000-000000000006',
   '00000000-0000-0000-0000-000000000006', '00000000-0000-0001-0000-000000000011',
   '2026-05-15', '2026-05-29', '2026-05-28', 'finalizado'),
  -- Rafael Costa: Código Limpo — 2ª cópia (explica disponivel=0 com total=2)
  ('00000000-0001-0000-0000-000000000007',
   '00000000-0000-0000-0000-000000000006', '00000000-0000-0001-0000-000000000002',
   '2026-06-01', '2026-06-15', NULL, 'em_andamento')
ON CONFLICT (id) DO NOTHING;

-- ---- RESERVAS (5 registros) ----
INSERT INTO public.reservations (id, user_id, book_id, data_reserva, prazo_retirada, status)
VALUES
  ('00000010-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000001', '00000000-0000-0001-0000-000000000001',
   '2026-06-08', '2026-06-10', 'ativa'),
  ('00000010-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003', '00000000-0000-0001-0000-000000000004',
   '2026-06-07', '2026-06-09', 'ativa'),
  ('00000010-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000004', '00000000-0000-0001-0000-000000000007',
   '2026-05-30', '2026-06-01', 'expirada'),
  ('00000010-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000001', '00000000-0000-0001-0000-000000000010',
   '2026-04-20', '2026-04-22', 'concluida'),
  ('00000010-0000-0000-0000-000000000005',
   '00000000-0000-0000-0000-000000000005', '00000000-0000-0001-0000-000000000003',
   '2026-05-10', '2026-05-12', 'cancelada')
ON CONFLICT (id) DO NOTHING;

-- ---- FILA DE ESPERA (3 posições) ----
-- Regra: ninguém pode estar na fila de um livro que já tem emprestado
INSERT INTO public.queue_entries (id, user_id, book_id, data_entrada, posicao, notificado)
VALUES
  -- Ana Santos aguarda Código Limpo (pos 1) — João Silva foi removido por já ter o livro
  ('00001000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000003', '00000000-0000-0001-0000-000000000002',
   '2026-06-01', 1, false),
  -- Pedro Lima aguarda Código Limpo (pos 2)
  ('00001000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000004', '00000000-0000-0001-0000-000000000002',
   '2026-06-03', 2, false),
  -- Rafael Costa aguarda Padrões de Projeto (pos 1, notificado=true — 1 cópia disponível para retirada)
  -- Carla foi removida da fila por já ter retirado o livro via notificação de fila
  ('00001000-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000006', '00000000-0000-0001-0000-000000000011',
   '2026-06-04', 1, true)
ON CONFLICT DO NOTHING;

-- ================================================================
-- FIM DO SCRIPT
-- Verifique se todas as tabelas foram criadas em:
-- Supabase > Table Editor
-- ================================================================
