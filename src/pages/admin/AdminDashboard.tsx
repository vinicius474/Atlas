import { useNavigate } from 'react-router-dom';
import { BookOpen, BookMarked, FileText, AlertCircle, Clock, Users, BarChart2, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DashboardCard from '../../components/DashboardCard';

export default function AdminDashboard() {
  const { currentUser, books, loans, reservations, queue, users } = useApp();
  const navigate = useNavigate();

  if (!currentUser || currentUser.role !== 'funcionario') {
    navigate('/login', { replace: true });
    return null;
  }

  const totalBooks = books.length;
  const availableBooks = books.filter(b => b.quantidadeDisponivel > 0).length;
  const activeLoans = loans.filter(l => l.status === 'em_andamento' || l.status === 'atrasado').length;
  const overdueLoans = loans.filter(l => l.status === 'atrasado').length;
  const pendingReservations = reservations.filter(r => r.status === 'ativa').length;
  const queueCount = queue.length;
  const studentCount = users.filter(u => u.role === 'aluno').length;

  const recentLoans = loans.filter(l => l.status !== 'finalizado').slice(0, 5);

  const getBook = (id: string) => books.find(b => b.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-100">Painel Atlas</h1>
          <p className="text-slate-400 text-sm mt-1">Olá, {currentUser.nome}! Visão geral da operação do acervo acadêmico.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <DashboardCard title="Total de Livros" value={totalBooks} icon={BookOpen} color="blue" />
          <DashboardCard title="Livros Disponíveis" value={availableBooks} icon={BookMarked} color="green" />
          <DashboardCard title="Empréstimos Ativos" value={activeLoans} icon={FileText} color="yellow" subtitle={overdueLoans > 0 ? `${overdueLoans} em atraso` : undefined} />
          <DashboardCard title="Reservas Pendentes" value={pendingReservations} icon={Clock} color="purple" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <DashboardCard title="Livros em Atraso" value={overdueLoans} icon={AlertCircle} color="red" />
          <DashboardCard title="Na Fila de Espera" value={queueCount} icon={Clock} color="orange" />
          <DashboardCard title="Alunos Cadastrados" value={studentCount} icon={Users} color="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-100 flex items-center gap-2">
                <BarChart2 size={18} className="text-blue-400" /> Empréstimos Ativos
              </h2>
              <button onClick={() => navigate('/admin/emprestimos')} className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1">
                Ver todos <ArrowRight size={12} />
              </button>
            </div>
            {recentLoans.length === 0 ? (
              <p className="text-slate-600 text-sm text-center py-8">Nenhum empréstimo ativo.</p>
            ) : (
              <div className="space-y-3">
                {recentLoans.map(loan => {
                  const book = getBook(loan.bookId);
                  const user = getUser(loan.userId);
                  return (
                    <div key={loan.id} className={`flex items-center gap-3 p-3 rounded-xl border ${
                      loan.status === 'atrasado'
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-slate-800/60 border-white/5'
                    }`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        loan.status === 'atrasado' ? 'bg-red-500/20' : 'bg-blue-500/15'
                      }`}>
                        <BookOpen size={14} className={loan.status === 'atrasado' ? 'text-red-400' : 'text-blue-400'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-100 truncate">{book?.titulo}</p>
                        <p className="text-xs text-slate-500">{user?.nome} · Devolver até {formatDate(loan.dataPrevistaDevolucao)}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                        loan.status === 'atrasado'
                          ? 'bg-red-500/15 text-red-300 border-red-500/25'
                          : 'bg-blue-500/15 text-blue-300 border-blue-500/25'
                      }`}>
                        {loan.status === 'atrasado' ? 'Atrasado' : 'Em andamento'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-100 flex items-center gap-2">
                <Clock size={18} className="text-purple-400" /> Reservas Ativas
              </h2>
              <button onClick={() => navigate('/admin/reservas')} className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1">
                Ver todas <ArrowRight size={12} />
              </button>
            </div>
            {reservations.filter(r => r.status === 'ativa').length === 0 ? (
              <p className="text-slate-600 text-sm text-center py-8">Nenhuma reserva ativa.</p>
            ) : (
              <div className="space-y-3">
                {reservations.filter(r => r.status === 'ativa').map(res => {
                  const book = getBook(res.bookId);
                  const user = getUser(res.userId);
                  return (
                    <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center shrink-0">
                        <BookMarked size={14} className="text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-100 truncate">{book?.titulo}</p>
                        <p className="text-xs text-slate-500">{user?.nome} · Retirar até {formatDate(res.prazoDevolucao)}</p>
                      </div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">Ativa</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
