import { Loan } from './types';

export const loansData: Loan[] = [
  {
    id: 'l1',
    userId: 'u1',
    bookId: 'b2',
    dataRetirada: '2026-05-20',
    dataPrevistaDevolucao: '2026-06-03',
    status: 'atrasado',
  },
  {
    id: 'l2',
    userId: 'u3',
    bookId: 'b6',
    dataRetirada: '2026-06-01',
    dataPrevistaDevolucao: '2026-06-15',
    status: 'em_andamento',
  },
  {
    id: 'l3',
    userId: 'u4',
    bookId: 'b9',
    dataRetirada: '2026-05-25',
    dataPrevistaDevolucao: '2026-06-08',
    status: 'atrasado',
  },
  {
    id: 'l4',
    userId: 'u5',
    bookId: 'b11',
    dataRetirada: '2026-06-05',
    dataPrevistaDevolucao: '2026-06-19',
    status: 'em_andamento',
  },
  {
    id: 'l5',
    userId: 'u1',
    bookId: 'b8',
    dataRetirada: '2026-04-10',
    dataPrevistaDevolucao: '2026-04-24',
    dataDevolucao: '2026-04-22',
    status: 'finalizado',
  },
  {
    id: 'l6',
    userId: 'u6',
    bookId: 'b11',
    dataRetirada: '2026-05-15',
    dataPrevistaDevolucao: '2026-05-29',
    dataDevolucao: '2026-05-28',
    status: 'finalizado',
  },
];
