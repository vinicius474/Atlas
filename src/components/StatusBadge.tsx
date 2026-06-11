import { BookStatus, ReservationStatus, LoanStatus } from '../data/types';

type AnyStatus = BookStatus | ReservationStatus | LoanStatus;

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  disponivel:   { label: 'Disponível',   className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' },
  emprestado:   { label: 'Emprestado',   className: 'bg-red-500/15 text-red-300 border border-red-500/25' },
  reservado:    { label: 'Reservado',    className: 'bg-blue-500/15 text-blue-300 border border-blue-500/25' },
  ativa:        { label: 'Ativa',        className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' },
  expirada:     { label: 'Expirada',     className: 'bg-red-500/15 text-red-300 border border-red-500/25' },
  concluida:    { label: 'Concluída',    className: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' },
  cancelada:    { label: 'Cancelada',    className: 'bg-orange-500/15 text-orange-300 border border-orange-500/25' },
  em_andamento: { label: 'Em andamento', className: 'bg-blue-500/15 text-blue-300 border border-blue-500/25' },
  atrasado:     { label: 'Atrasado',     className: 'bg-red-500/15 text-red-300 border border-red-500/25' },
  finalizado:   { label: 'Finalizado',   className: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' },
};

interface StatusBadgeProps {
  status: AnyStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}
