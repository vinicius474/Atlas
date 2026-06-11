import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookMarked, BookOpen, AlertCircle, Clock, Compass, Calendar, X, Library } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import ConfirmationModal from '../components/ConfirmationModal';
import { Book, Reservation, Loan, QueueEntry } from '../data/types';

type Tab = 'reservas' | 'emprestimos' | 'fila';

export default function StudentDashboard() {
  const { currentUser, books, reservations, loans, queue, cancelReservation } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('reservas');
  const [cancelModal, setCancelModal] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== 'aluno') {
    navigate('/login', { replace: true });
    return null;
  }

  const myReservations = reservations.filter(r => r.userId === currentUser.id);
  const myLoans = loans.filter(l => l.userId === currentUser.id);
  const myQueue = queue.filter(q => q.userId === currentUser.id);

  const activeReservations = myReservations.filter(r => r.status === 'ativa');
  const activeLoans = myLoans.filter(l => l.status === 'em_andamento' || l.status === 'atrasado');
  const overdueLoans = myLoans.filter(l => l.status === 'atrasado');

  const getBook = (bookId: string): Book | undefined => books.find(b => b.id === bookId);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  const handleCancelReservation = async (id: string) => {
    await cancelReservation(id);
    setCancelModal(null);
  };

  const TABS: { key: Tab; label: string; count: number }[] = [
    { key: 'reservas', label: 'Minhas Reservas', count: myReservations.length },
    { key: 'emprestimos', label: 'Meus Empréstimos', count: myLoans.length },
    { key: 'fila', label: 'Fila de Espera', count: myQueue.length },
  ];

  return (
    <div className="min-h-screen bg-atlas-navy">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
            <Compass size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Meu Atlas</h1>
            <p className="text-slate-400 text-sm">Olá, {currentUser.nome}! Aqui está sua jornada acadêmica no acervo.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <DashboardCard title="Reservas Ativas" value={activeReservations.length} icon={BookMarked} color="blue" />
          <DashboardCard title="Empréstimos" value={activeLoans.length} icon={BookOpen} color="green" />
          <DashboardCard title="Livros em Atraso" value={overdueLoans.length} icon={AlertCircle} color="red" />
          <DashboardCard title="Na Fila de Espera" value={myQueue.length} icon={Clock} color="purple" />
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl">
          <div className="flex border-b border-white/10 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.label}
                <span className={`text-xs rounded-full px-2 py-0.5 ${
                  activeTab === tab.key ? 'bg-blue-500/15 text-blue-400' : 'bg-slate-800 text-slate-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="p-5">
            {activeTab === 'reservas' && (
              <div>
                {myReservations.length === 0 ? (
                  <EmptyState
                    icon={<BookMarked size={40} className="text-slate-700" />}
                    text="Nenhuma reserva encontrada."
                    action={<ActionLink to="/acervo" label="Consultar acervo" onClick={() => navigate('/acervo')} />}
                  />
                ) : (
                  <div className="space-y-3">
                    {myReservations.map((res: Reservation) => {
                      const book = getBook(res.bookId);
                      return (
                        <div key={res.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/60 border border-white/5 hover:bg-slate-800 hover:border-white/10 transition-all">
                          <div className="w-10 h-10 bg-blue-500/15 rounded-lg flex items-center justify-center shrink-0">
                            <BookOpen size={18} className="text-blue-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-100 text-sm truncate">{book?.titulo ?? 'Livro desconhecido'}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Calendar size={11} /> Reservado em {formatDate(res.dataReserva)}
                              </span>
                              {res.status === 'ativa' && (
                                <span className="text-xs text-amber-400 font-medium">
                                  Retirar até {formatDate(res.prazoDevolucao)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <StatusBadge status={res.status} />
                            {res.status === 'ativa' && (
                              <button
                                onClick={() => setCancelModal(res.id)}
                                className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                                title="Cancelar reserva"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'emprestimos' && (
              <div>
                {myLoans.length === 0 ? (
                  <EmptyState icon={<BookOpen size={40} className="text-slate-700" />} text="Nenhum empréstimo registrado." />
                ) : (
                  <div className="space-y-3">
                    {myLoans.map((loan: Loan) => {
                      const book = getBook(loan.bookId);
                      return (
                        <div key={loan.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                          loan.status === 'atrasado'
                            ? 'bg-red-500/10 border-red-500/20'
                            : 'bg-slate-800/60 border-white/5 hover:bg-slate-800 hover:border-white/10'
                        }`}>
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                            loan.status === 'atrasado' ? 'bg-red-500/20' : 'bg-emerald-500/15'
                          }`}>
                            <BookOpen size={18} className={loan.status === 'atrasado' ? 'text-red-400' : 'text-emerald-400'} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-100 text-sm truncate">{book?.titulo ?? 'Livro desconhecido'}</p>
                            <div className="flex flex-wrap gap-3 mt-1">
                              <span className="text-xs text-slate-500">Retirado em {formatDate(loan.dataRetirada)}</span>
                              {loan.status !== 'finalizado' && (
                                <span className={`text-xs font-medium ${loan.status === 'atrasado' ? 'text-red-400' : 'text-slate-400'}`}>
                                  Devolver até {formatDate(loan.dataPrevistaDevolucao)}
                                </span>
                              )}
                              {loan.dataDevolucao && (
                                <span className="text-xs text-slate-500">Devolvido em {formatDate(loan.dataDevolucao)}</span>
                              )}
                            </div>
                          </div>
                          <StatusBadge status={loan.status} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'fila' && (
              <div>
                {myQueue.length === 0 ? (
                  <EmptyState
                    icon={<Clock size={40} className="text-slate-700" />}
                    text="Você não está em nenhuma fila de espera."
                    action={<ActionLink to="/acervo" label="Consultar acervo" onClick={() => navigate('/acervo')} />}
                  />
                ) : (
                  <div className="space-y-3">
                    {myQueue.map((entry: QueueEntry) => {
                      const book = getBook(entry.bookId);
                      return (
                        <div key={entry.id} className="flex items-center gap-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center shrink-0 font-bold text-purple-300 text-lg">
                            {entry.posicao}º
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-100 text-sm truncate">{book?.titulo ?? 'Livro desconhecido'}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              Na fila desde {formatDate(entry.dataEntrada)} · Posição {entry.posicao}
                            </p>
                          </div>
                          <div>
                            {entry.notificado ? (
                              <span className="text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full px-2.5 py-1 font-medium">Notificado</span>
                            ) : (
                              <span className="text-xs bg-purple-500/15 text-purple-300 border border-purple-500/25 rounded-full px-2.5 py-1 font-medium">Aguardando</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!cancelModal}
        title="Cancelar reserva"
        message="Tem certeza que deseja cancelar esta reserva? O livro voltará a ficar disponível para outros usuários."
        confirmLabel="Sim, cancelar"
        cancelLabel="Manter reserva"
        variant="danger"
        onConfirm={() => cancelModal && handleCancelReservation(cancelModal)}
        onCancel={() => setCancelModal(null)}
      />
    </div>
  );
}

function EmptyState({ icon, text, action }: { icon: React.ReactNode; text: string; action?: React.ReactNode }) {
  return (
    <div className="text-center py-16">
      <div className="flex justify-center mb-3">{icon}</div>
      <p className="text-slate-400 font-medium">{text}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

function ActionLink({ label, onClick }: { to: string; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-sm text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 mx-auto transition-colors">
      <Library size={14} /> {label} →
    </button>
  );
}
