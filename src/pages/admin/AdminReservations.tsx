import { useState } from 'react';
import { CalendarCheck, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationModal from '../../components/ConfirmationModal';

type Toast = { type: 'success' | 'error'; message: string };

export default function AdminReservations() {
  const { books, users, reservations, confirmPickup, cancelReservation, expireReservation } = useApp();
  const [filter, setFilter] = useState<'todos' | 'ativa' | 'expirada' | 'concluida' | 'cancelada'>('todos');
  const [actionModal, setActionModal] = useState<{ id: string; type: 'pickup' | 'cancel' | 'expire' } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const getBook = (id: string) => books.find(b => b.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  const filtered = reservations.filter(r => filter === 'todos' || r.status === filter);

  const handleAction = async () => {
    if (!actionModal) return;
    if (actionModal.type === 'pickup') {
      const result = await confirmPickup(actionModal.id);
      showToast(result.success ? 'success' : 'error', result.message);
    } else if (actionModal.type === 'cancel') {
      await cancelReservation(actionModal.id);
      showToast('success', 'Reserva cancelada com sucesso.');
    } else {
      await expireReservation(actionModal.id);
      showToast('success', 'Reserva marcada como expirada.');
    }
    setActionModal(null);
  };

  const ACTION_LABELS = {
    pickup: { title: 'Confirmar retirada', msg: 'Confirmar que o usuário retirou o livro? Isso registrará um empréstimo.', btn: 'Confirmar retirada' },
    cancel: { title: 'Cancelar reserva', msg: 'Deseja cancelar esta reserva? O livro voltará a ficar disponível.', btn: 'Cancelar reserva' },
    expire: { title: 'Marcar como expirada', msg: 'Marcar esta reserva como expirada? O livro voltará a ficar disponível.', btn: 'Marcar expirada' },
  };

  const TABS = [
    { key: 'todos' as const, label: 'Todas' },
    { key: 'ativa' as const, label: 'Ativas' },
    { key: 'expirada' as const, label: 'Expiradas' },
    { key: 'concluida' as const, label: 'Concluídas' },
    { key: 'cancelada' as const, label: 'Canceladas' },
  ];

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        {toast && (
          <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
            <CheckCircle size={16} /> {toast.message}
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Reservas</h1>
          <p className="text-slate-400 text-sm mt-1">{reservations.filter(r => r.status === 'ativa').length} reservas ativas</p>
        </div>

        <div className="flex gap-1 bg-slate-900 border border-white/10 rounded-xl p-1 mb-5 overflow-x-auto w-fit">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${filter === tab.key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <CalendarCheck size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">Nenhuma reserva encontrada.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.map(res => {
                const book = getBook(res.bookId);
                const user = getUser(res.userId);
                return (
                  <div key={res.id} className="flex flex-col md:flex-row items-start md:items-center gap-3 px-5 py-4 hover:bg-slate-800/40 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-100 text-sm">{book?.titulo ?? '-'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{user?.nome} · Reservado em {formatDate(res.dataReserva)}</p>
                      <p className="text-xs text-slate-600 mt-0.5">Prazo: {formatDate(res.prazoDevolucao)}</p>
                    </div>
                    <StatusBadge status={res.status} />
                    {res.status === 'ativa' && (
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => setActionModal({ id: res.id, type: 'pickup' })}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors">
                          Confirmar retirada
                        </button>
                        <button onClick={() => setActionModal({ id: res.id, type: 'expire' })}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors">
                          Expirar
                        </button>
                        <button onClick={() => setActionModal({ id: res.id, type: 'cancel' })}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg transition-colors">
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!actionModal}
        title={actionModal ? ACTION_LABELS[actionModal.type].title : ''}
        message={actionModal ? ACTION_LABELS[actionModal.type].msg : ''}
        confirmLabel={actionModal ? ACTION_LABELS[actionModal.type].btn : ''}
        variant={actionModal?.type === 'pickup' ? 'info' : 'danger'}
        onConfirm={handleAction}
        onCancel={() => setActionModal(null)}
      />
    </div>
  );
}
