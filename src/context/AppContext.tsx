import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Book, Loan, Reservation, QueueEntry } from '../data/types';
import { supabase } from '../lib/supabase';

interface AppContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, senha: string) => Promise<boolean>;
  logout: () => Promise<void>;
  users: User[];
  books: Book[];
  loans: Loan[];
  reservations: Reservation[];
  queue: QueueEntry[];
  refreshData: () => Promise<void>;
  addBook: (book: Omit<Book, 'id'>) => Promise<void>;
  updateBook: (id: string, book: Partial<Book>) => Promise<void>;
  removeBook: (id: string) => Promise<void>;
  addReservation: (userId: string, bookId: string) => Promise<{ success: boolean; message: string }>;
  cancelReservation: (reservationId: string) => Promise<void>;
  addToQueue: (userId: string, bookId: string) => Promise<{ success: boolean; message: string; position?: number }>;
  registerLoan: (userId: string, bookId: string) => Promise<{ success: boolean; message: string }>;
  registerReturn: (loanId: string) => Promise<{ success: boolean; message: string }>;
  confirmPickup: (reservationId: string) => Promise<{ success: boolean; message: string }>;
  expireReservation: (reservationId: string) => Promise<void>;
  removeFromQueue: (queueId: string) => Promise<void>;
  notifyNextInQueue: (bookId: string) => Promise<void>;
}

// Mappers: colunas snake_case do banco → interface camelCase do app
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProfile(row: any, email?: string): User {
  return {
    id: row.id,
    nome: row.nome,
    email: email ?? row.email ?? '',
    role: row.role,
    matricula: row.matricula ?? undefined,
    registro: row.registro ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBook(row: any): Book {
  return {
    id: row.id,
    titulo: row.titulo,
    autor: row.autor,
    categoria: row.categoria,
    codigo: row.codigo,
    descricao: row.descricao ?? '',
    quantidadeTotal: row.quantidade_total,
    quantidadeDisponivel: row.quantidade_disponivel,
    status: row.status,
    localizacao: row.localizacao,
    capa: row.capa ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLoan(row: any): Loan {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    dataRetirada: row.data_retirada,
    dataPrevistaDevolucao: row.data_prevista_devolucao,
    dataDevolucao: row.data_devolucao ?? undefined,
    status: row.status,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapReservation(row: any): Reservation {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    dataReserva: row.data_reserva,
    prazoDevolucao: row.prazo_retirada,
    status: row.status,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapQueueEntry(row: any): QueueEntry {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    dataEntrada: row.data_entrada,
    posicao: row.posicao,
    notificado: row.notificado,
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);

  const fetchAllData = useCallback(async () => {
    // Atualiza empréstimos vencidos antes de buscar
    await supabase.rpc('refresh_loan_statuses');

    const [booksRes, loansRes, reservationsRes, queueRes, profilesRes] = await Promise.all([
      supabase.from('books').select('*').order('titulo'),
      supabase.from('loans').select('*').order('created_at', { ascending: false }),
      supabase.from('reservations').select('*').order('created_at', { ascending: false }),
      supabase.from('queue_entries').select('*').order('book_id').order('posicao'),
      supabase.from('profiles').select('*').order('nome'),
    ]);

    if (booksRes.data)        setBooks(booksRes.data.map(mapBook));
    if (loansRes.data)        setLoans(loansRes.data.map(mapLoan));
    if (reservationsRes.data) setReservations(reservationsRes.data.map(mapReservation));
    if (queueRes.data)        setQueue(queueRes.data.map(mapQueueEntry));
    if (profilesRes.data)     setUsers(profilesRes.data.map(r => mapProfile(r)));
  }, []);

  // Verifica sessão existente ao carregar o app
  useEffect(() => {
    const init = async () => {
      // Livros são públicos — carregar sempre, mesmo sem login
      const { data: publicBooks } = await supabase.from('books').select('*').order('titulo');
      if (publicBooks) setBooks(publicBooks.map(mapBook));

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          setCurrentUser(mapProfile(profile, session.user.email));
          await fetchAllData();
        }
      }
      setLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setUsers([]);
        setLoans([]);
        setReservations([]);
        setQueue([]);
        // Mantém livros visíveis no catálogo público após logout
        const { data } = await supabase.from('books').select('*').order('titulo');
        if (data) setBooks(data.map(mapBook));
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchAllData]);

  const login = useCallback(async (email: string, senha: string): Promise<boolean> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error || !data.user) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (!profile) return false;

    setCurrentUser(mapProfile(profile, data.user.email));
    await fetchAllData();
    return true;
  }, [fetchAllData]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, []);

  const refreshData = useCallback(async () => {
    await fetchAllData();
  }, [fetchAllData]);

  // ---- CRUD de Livros ----

  const addBook = useCallback(async (bookData: Omit<Book, 'id'>) => {
    const { error } = await supabase.from('books').insert({
      titulo: bookData.titulo,
      autor: bookData.autor,
      categoria: bookData.categoria,
      codigo: bookData.codigo,
      descricao: bookData.descricao,
      quantidade_total: bookData.quantidadeTotal,
      quantidade_disponivel: bookData.quantidadeDisponivel,
      status: bookData.status,
      localizacao: bookData.localizacao,
      capa: bookData.capa ?? null,
    });
    if (!error) await fetchAllData();
  }, [fetchAllData]);

  const updateBook = useCallback(async (id: string, bookData: Partial<Book>) => {
    const updates: Record<string, unknown> = {};
    if (bookData.titulo              !== undefined) updates.titulo                = bookData.titulo;
    if (bookData.autor               !== undefined) updates.autor                 = bookData.autor;
    if (bookData.categoria           !== undefined) updates.categoria             = bookData.categoria;
    if (bookData.codigo              !== undefined) updates.codigo                = bookData.codigo;
    if (bookData.descricao           !== undefined) updates.descricao             = bookData.descricao;
    if (bookData.quantidadeTotal     !== undefined) updates.quantidade_total      = bookData.quantidadeTotal;
    if (bookData.quantidadeDisponivel !== undefined) updates.quantidade_disponivel = bookData.quantidadeDisponivel;
    if (bookData.status              !== undefined) updates.status                = bookData.status;
    if (bookData.localizacao         !== undefined) updates.localizacao           = bookData.localizacao;
    if (bookData.capa                !== undefined) updates.capa                  = bookData.capa;

    const { error } = await supabase.from('books').update(updates).eq('id', id);
    if (!error) await fetchAllData();
  }, [fetchAllData]);

  const removeBook = useCallback(async (id: string) => {
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (!error) await fetchAllData();
  }, [fetchAllData]);

  // ---- Operações de Negócio via RPC (atômicas no banco) ----

  const addReservation = useCallback(async (
    _userId: string, bookId: string
  ): Promise<{ success: boolean; message: string }> => {
    const { data, error } = await supabase.rpc('reservar_livro', { p_book_id: bookId });
    if (error) return { success: false, message: error.message };
    await fetchAllData();
    return data as { success: boolean; message: string };
  }, [fetchAllData]);

  const cancelReservation = useCallback(async (reservationId: string) => {
    await supabase.rpc('cancelar_reserva', { p_reservation_id: reservationId });
    await fetchAllData();
  }, [fetchAllData]);

  const addToQueue = useCallback(async (
    _userId: string, bookId: string
  ): Promise<{ success: boolean; message: string; position?: number }> => {
    const { data, error } = await supabase.rpc('entrar_na_fila', { p_book_id: bookId });
    if (error) return { success: false, message: error.message };
    await fetchAllData();
    const result = data as { success: boolean; message: string; posicao?: number };
    return { success: result.success, message: result.message, position: result.posicao };
  }, [fetchAllData]);

  const registerLoan = useCallback(async (
    userId: string, bookId: string
  ): Promise<{ success: boolean; message: string }> => {
    const { data, error } = await supabase.rpc('registrar_emprestimo', {
      p_user_id: userId,
      p_book_id: bookId,
    });
    if (error) return { success: false, message: error.message };
    await fetchAllData();
    return data as { success: boolean; message: string };
  }, [fetchAllData]);

  const registerReturn = useCallback(async (
    loanId: string
  ): Promise<{ success: boolean; message: string }> => {
    const { data, error } = await supabase.rpc('registrar_devolucao', { p_loan_id: loanId });
    if (error) return { success: false, message: error.message };
    await fetchAllData();
    return data as { success: boolean; message: string };
  }, [fetchAllData]);

  const confirmPickup = useCallback(async (
    reservationId: string
  ): Promise<{ success: boolean; message: string }> => {
    const { data, error } = await supabase.rpc('confirmar_retirada', { p_reservation_id: reservationId });
    if (error) return { success: false, message: error.message };
    await fetchAllData();
    return data as { success: boolean; message: string };
  }, [fetchAllData]);

  const expireReservation = useCallback(async (reservationId: string) => {
    await supabase.rpc('expirar_reserva', { p_reservation_id: reservationId });
    await fetchAllData();
  }, [fetchAllData]);

  const removeFromQueue = useCallback(async (queueId: string) => {
    await supabase.rpc('remover_da_fila', { p_queue_id: queueId });
    await fetchAllData();
  }, [fetchAllData]);

  const notifyNextInQueue = useCallback(async (bookId: string) => {
    await supabase.rpc('notificar_proximo_na_fila', { p_book_id: bookId });
    await fetchAllData();
  }, [fetchAllData]);

  return (
    <AppContext.Provider value={{
      currentUser, loading,
      login, logout,
      users, books, loans, reservations, queue,
      refreshData,
      addBook, updateBook, removeBook,
      addReservation, cancelReservation,
      addToQueue,
      registerLoan, registerReturn, confirmPickup,
      expireReservation, removeFromQueue, notifyNextInQueue,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
