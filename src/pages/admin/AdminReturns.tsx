import { useState } from 'react';
import { RotateCcw, Search, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationModal from '../../components/ConfirmationModal';

type Toast = { type: 'success' | 'error'; message: string };

export default function AdminReturns() {
  const { books, users, loans, registerReturn } = useApp();
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const getBook = (id: string) => books.find(b => b.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  const activeLoans = loans.filter(l => l.status === 'em_andamento' || l.status === 'atrasado');

  const filtered = activeLoans.filter(loan => {
    if (!search) return true;
    const book = getBook(loan.bookId);
    const user = getUser(loan.userId);
    const term = search.toLowerCase();
    return (
      book?.titulo.toLowerCase().includes(term) ||
      user?.nome.toLowerCase().includes(term) ||
      user?.matricula?.toLowerCase().includes(term)
    );
  });

  const handleReturn = async () => {
    if (!confirmId) return;
    const result = await registerReturn(confirmId);
    showToast(result.success ? 'success' : 'error', result.message);
    setConfirmId(null);
  };

  const confirmLoan = loans.find(l => l.id === confirmId);
  const confirmBook = confirmLoan ? getBook(confirmLoan.bookId) : null;
  const confirmUser = confirmLoan ? getUser(confirmLoan.userId) : null;

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        {toast && (
          <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium max-w-sm ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
            <CheckCircle size={16} /> {toast.message}
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Devoluções</h1>
          <p className="text-slate-400 text-sm mt-1">Registre a devolução de livros emprestados.</p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 mb-6">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por nome do aluno, matrícula ou título do livro..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors"
            />
          </div>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[2fr,1fr,1fr,1fr,auto] gap-4 px-5 py-3 bg-slate-800/60 border-b border-white/10 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <span>Livro</span><span>Usuário</span><span>Retirada</span><span>Prazo</span><span>Ação</span>
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <RotateCcw size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">{search ? 'Nenhum empréstimo encontrado.' : 'Nenhum empréstimo ativo para devolução.'}</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.map(loan => {
                const book = getBook(loan.bookId);
                const user = getUser(loan.userId);
                return (
                  <div key={loan.id} className={`flex flex-col md:grid md:grid-cols-[2fr,1fr,1fr,1fr,auto] gap-2 md:gap-4 px-5 py-4 transition-colors ${loan.status === 'atrasado' ? 'bg-red-500/10' : 'hover:bg-slate-800/40'}`}>
                    <div>
                      <p className="font-semibold text-slate-100 text-sm">{book?.titulo ?? '-'}</p>
                      <StatusBadge status={loan.status} />
                    </div>
                    <div className="text-sm text-slate-400">{user?.nome ?? '-'}</div>
                    <div className="text-sm text-slate-500">{formatDate(loan.dataRetirada)}</div>
                    <div className={`text-sm font-medium ${loan.status === 'atrasado' ? 'text-red-400' : 'text-slate-500'}`}>
                      {formatDate(loan.dataPrevistaDevolucao)}
                    </div>
                    <div>
                      <button
                        onClick={() => setConfirmId(loan.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        <RotateCcw size={12} /> Registrar devolução
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!confirmId}
        title="Registrar devolução"
        message={`Confirmar devolução de "${confirmBook?.titulo}" por ${confirmUser?.nome}?`}
        confirmLabel="Confirmar devolução"
        onConfirm={handleReturn}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
