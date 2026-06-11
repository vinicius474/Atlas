import { useState } from 'react';
import { FileText, Plus, CheckCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

type Toast = { type: 'success' | 'error'; message: string };

const selectClass = "w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm disabled:opacity-50 disabled:cursor-not-allowed";

export default function AdminLoans() {
  const { books, users, loans, reservations, registerLoan } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);
  const [filter, setFilter] = useState<'todos' | 'em_andamento' | 'atrasado' | 'finalizado'>('todos');

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const getBook = (id: string) => books.find(b => b.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  const alunos = users.filter(u => u.role === 'aluno');
  const filteredLoans = loans.filter(l => filter === 'todos' || l.status === filter);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await registerLoan(selectedUser, selectedBook);
    showToast(result.success ? 'success' : 'error', result.message);
    if (result.success) { setShowForm(false); setSelectedUser(''); setSelectedBook(''); }
  };

  const hasReservation = (userId: string, bookId: string) =>
    reservations.some(r => r.userId === userId && r.bookId === bookId && r.status === 'ativa');

  const eligibleBooks = selectedUser
    ? books.filter(b => b.quantidadeDisponivel > 0 || hasReservation(selectedUser, b.id))
    : [];

  const FILTER_TABS = [
    { key: 'todos' as const, label: 'Todos' },
    { key: 'em_andamento' as const, label: 'Em andamento' },
    { key: 'atrasado' as const, label: 'Atrasados' },
    { key: 'finalizado' as const, label: 'Finalizados' },
  ];

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        {toast && (
          <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
            <CheckCircle size={16} /> {toast.message}
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Empréstimos</h1>
            <p className="text-slate-400 text-sm mt-1">{loans.filter(l => l.status !== 'finalizado').length} empréstimos ativos</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-900/40">
            <Plus size={16} /> Registrar empréstimo
          </button>
        </div>

        <div className="flex gap-1 bg-slate-900 border border-white/10 rounded-xl p-1 mb-5 overflow-x-auto w-fit">
          {FILTER_TABS.map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${filter === tab.key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[2fr,1fr,1fr,1fr,1fr] gap-4 px-5 py-3 bg-slate-800/60 border-b border-white/10 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <span>Livro</span><span>Usuário</span><span>Retirada</span><span>Devolução</span><span>Status</span>
          </div>
          {filteredLoans.length === 0 ? (
            <div className="text-center py-16">
              <FileText size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">Nenhum empréstimo encontrado.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filteredLoans.map(loan => {
                const book = getBook(loan.bookId);
                const user = getUser(loan.userId);
                return (
                  <div key={loan.id} className={`flex flex-col md:grid md:grid-cols-[2fr,1fr,1fr,1fr,1fr] gap-2 md:gap-4 px-5 py-4 transition-colors ${loan.status === 'atrasado' ? 'bg-red-500/10' : 'hover:bg-slate-800/40'}`}>
                    <div className="font-semibold text-slate-100 text-sm">{book?.titulo ?? '-'}</div>
                    <div className="text-sm text-slate-400">{user?.nome ?? '-'}</div>
                    <div className="text-sm text-slate-500">{formatDate(loan.dataRetirada)}</div>
                    <div className="text-sm text-slate-500">{loan.dataDevolucao ? formatDate(loan.dataDevolucao) : formatDate(loan.dataPrevistaDevolucao)}</div>
                    <div><StatusBadge status={loan.status} /></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-100">Registrar Empréstimo</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
            </div>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Usuário (Aluno)</label>
                <select value={selectedUser} onChange={e => { setSelectedUser(e.target.value); setSelectedBook(''); }} required className={selectClass}>
                  <option value="">Selecionar usuário</option>
                  {alunos.map(u => <option key={u.id} value={u.id}>{u.nome} ({u.matricula})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Livro</label>
                <select value={selectedBook} onChange={e => setSelectedBook(e.target.value)} required disabled={!selectedUser} className={selectClass}>
                  <option value="">Selecionar livro</option>
                  {eligibleBooks.map(b => (
                    <option key={b.id} value={b.id}>{b.titulo} ({hasReservation(selectedUser, b.id) ? 'Com reserva' : `${b.quantidadeDisponivel} disp.`})</option>
                  ))}
                </select>
                {selectedUser && eligibleBooks.length === 0 && <p className="text-xs text-red-400 mt-1">Nenhum livro disponível para este usuário.</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium text-sm">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-blue-900/40">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
