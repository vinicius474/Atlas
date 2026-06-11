export type UserRole = 'aluno' | 'funcionario';

export interface User {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  matricula?: string;
  registro?: string;
}

export type BookStatus = 'disponivel' | 'emprestado' | 'reservado';
export type BookCategory =
  | 'Tecnologia'
  | 'Engenharia de Software'
  | 'Administração'
  | 'Matemática'
  | 'Literatura'
  | 'História'
  | 'Comunicação'
  | 'Design'
  | 'Banco de Dados'
  | 'Programação';

export interface Book {
  id: string;
  titulo: string;
  autor: string;
  categoria: BookCategory;
  codigo: string;
  descricao: string;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  status: BookStatus;
  localizacao: string;
  capa?: string;
}

export type ReservationStatus = 'ativa' | 'expirada' | 'concluida' | 'cancelada';

export interface Reservation {
  id: string;
  userId: string;
  bookId: string;
  dataReserva: string;
  prazoDevolucao: string;
  status: ReservationStatus;
}

export type LoanStatus = 'em_andamento' | 'atrasado' | 'finalizado';

export interface Loan {
  id: string;
  userId: string;
  bookId: string;
  dataRetirada: string;
  dataPrevistaDevolucao: string;
  dataDevolucao?: string;
  status: LoanStatus;
}

export interface QueueEntry {
  id: string;
  userId: string;
  bookId: string;
  dataEntrada: string;
  posicao: number;
  notificado: boolean;
}
