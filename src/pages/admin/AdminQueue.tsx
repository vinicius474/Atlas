import { useState } from 'react';
import { Clock, Bell, Trash2, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ConfirmationModal from '../../components/ConfirmationModal';

type Toast = { type: 'success' | 'error'; message: string };

export default function AdminQueue() {
  const { books, users, queue, removeFromQueue, notifyNextInQueue } = useApp();
  const [selectedBook, setSelectedBook] = useState('todos');
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const getBook = (id: string) => books.find(b => b.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);
  const formatDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

  const booksWithQueue = books.filter(b => queue.some(q => q.bookId === b.id));

  const filteredQueue = queue
    .filter(q => selectedBook === 'todos' || q.bookId === selectedBook)
    .sort((a, b) => {
      if (a.bookId !== b.bookId) return a.bookId.localeCompare(b.bookId);
      return a.posicao - b.posicao;
    });

  const handleRemove = async () => {
    if (!removeId) return;
    await removeFromQueue(removeId);
    setRemoveId(null);
    showToast('success', 'Usuário removido da fila.');
  };

  const handleNotify = async (bookId: string) => {
    await notifyNextInQueue(bookId);
    showToast('success', 'Próximo usuário da fila marcado como notificado.');
  };

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        {toast && (
          <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
            <CheckCircle size={16} /> {toast.message}
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Fila de Espera</h1>
          <p className="text-slate-400 text-sm mt-1">{queue.length} usuário(s) na fila · {booksWithQueue.length} livro(s) com fila</p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 mb-6">
          <select value={selectedBook} onChange={e => setSelectedBook(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm">
            <option value="todos">Todos os livros</option>
            {booksWithQueue.map(b => (
              <option key={b.id} value={b.id}>{b.titulo} ({queue.filter(q => q.bookId === b.id).length} na fila)</option>
            ))}
          </select>
        </div>

        {booksWithQueue.length === 0 ? (
          <div className="text-center py-20 bg-slate-900 border border-white/10 rounded-2xl">
            <Clock size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Nenhuma fila de espera ativa.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {(selectedBook === 'todos' ? booksWithQueue : booksWithQueue.filter(b => b.id === selectedBook)).map(book => {
              const bookQueue = filteredQueue.filter(q => q.bookId === book.id);
              const nextUnnotified = bookQueue.find(q => !q.notificado && q.posicao === 1);
              return (
                <div key={book.id} className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 bg-slate-800/60 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-100">{book.titulo}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{bookQueue.length} pessoa(s) aguardando · {book.quantidadeDisponivel} disponível(is)</p>
                    </div>
                    {nextUnnotified && (
                      <button onClick={() => handleNotify(book.id)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors shadow-lg shadow-blue-900/40">
                        <Bell size={14} /> Notificar próximo
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-white/5">
                    {bookQueue.map(entry => {
                      const user = getUser(entry.userId);
                      return (
                        <div key={entry.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-800/40 transition-colors">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-base ${entry.posicao === 1 ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                            {entry.posicao}º
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-100 text-sm">{user?.nome ?? '-'}</p>
                            <p className="text-xs text-slate-500">Na fila desde {formatDate(entry.dataEntrada)}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {entry.notificado ? (
                              <span className="text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full px-2.5 py-1 font-medium">Notificado</span>
                            ) : (
                              <span className="text-xs bg-purple-500/15 text-purple-300 border border-purple-500/25 rounded-full px-2.5 py-1 font-medium">Aguardando</span>
                            )}
                            <button onClick={() => setRemoveId(entry.id)} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={!!removeId}
        title="Remover da fila"
        message="Deseja remover este usuário da fila de espera?"
        confirmLabel="Sim, remover"
        variant="danger"
        onConfirm={handleRemove}
        onCancel={() => setRemoveId(null)}
      />
    </div>
  );
}
