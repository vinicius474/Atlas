import { Reservation } from './types';

export const reservationsData: Reservation[] = [
  {
    id: 'r1',
    userId: 'u1',
    bookId: 'b1',
    dataReserva: '2026-06-08',
    prazoDevolucao: '2026-06-10',
    status: 'ativa',
  },
  {
    id: 'r2',
    userId: 'u3',
    bookId: 'b4',
    dataReserva: '2026-06-07',
    prazoDevolucao: '2026-06-09',
    status: 'ativa',
  },
  {
    id: 'r3',
    userId: 'u4',
    bookId: 'b7',
    dataReserva: '2026-05-30',
    prazoDevolucao: '2026-06-01',
    status: 'expirada',
  },
  {
    id: 'r4',
    userId: 'u1',
    bookId: 'b10',
    dataReserva: '2026-04-20',
    prazoDevolucao: '2026-04-22',
    status: 'concluida',
  },
  {
    id: 'r5',
    userId: 'u5',
    bookId: 'b3',
    dataReserva: '2026-05-10',
    prazoDevolucao: '2026-05-12',
    status: 'cancelada',
  },
];
