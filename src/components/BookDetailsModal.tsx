import { X, BookOpen, MapPin, Hash, Users, CheckCircle, Clock, LogIn } from 'lucide-react';
import { Book } from '../data/types';
import { useApp } from '../context/AppContext';
import { useState } from 'react';
import StatusBadge from './StatusBadge';
import { useNavigate } from 'react-router-dom';

interface BookDetailsModalProps {
  book: Book | null;
  onClose: () => void;
}

export default function BookDetailsModal({ book, onClose }: BookDetailsModalProps) {
  const { currentUser, addReservation, addToQueue, reservations, queue } = useApp();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string; position?: number } | null>(null);
  const [loading, setLoading] = useState(false);

  if (!book) return null;

  const alreadyReserved = currentUser
    ? reservations.some(r => r.userId === currentUser.id && r.bookId === book.id && r.status === 'ativa')
    : false;
  const alreadyInQueue = currentUser
    ? queue.some(q => q.userId === currentUser.id && q.bookId === book.id)
    : false;

  const handleReserve = async () => {
    if (!currentUser) {
      setFeedback({ type: 'info', message: 'Faça login para realizar esta ação.' });
      return;
    }
    setLoading(true);
    const result = await addReservation(currentUser.id, book.id);
    setFeedback({ type: result.success ? 'success' : 'error', message: result.message });
    setLoading(false);
  };

  const handleQueue = async () => {
    if (!currentUser) {
      setFeedback({ type: 'info', message: 'Faça login para realizar esta ação.' });
      return;
    }
    setLoading(true);
    const result = await addToQueue(currentUser.id, book.id);
    setFeedback({ type: result.success ? 'success' : 'error', message: result.message, position: result.position });
    setLoading(false);
  };

  const isAvailable = book.quantidadeDisponivel > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-900 border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg font-bold text-slate-100">Detalhes do Livro</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-white/5 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex gap-4">
            <div className="w-16 h-22 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-blue-900/60">
              <BookOpen size={28} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100 leading-tight">{book.titulo}</h3>
              <p className="text-slate-400 mt-1 text-sm">{book.autor}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs bg-amber-500/10 text-amber-300 rounded-full px-2.5 py-0.5 font-medium border border-amber-500/20">{book.categoria}</span>
                <StatusBadge status={book.status} />
              </div>
            </div>
          </div>

          <p className="text-slate-400 text-sm leading-relaxed">{book.descricao}</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/60 border border-white/5 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                <Hash size={12} /> <span>Código</span>
              </div>
              <p className="font-semibold text-slate-200 text-sm">{book.codigo}</p>
            </div>
            <div className="bg-slate-800/60 border border-white/5 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                <Users size={12} /> <span>Exemplares</span>
              </div>
              <p className="font-semibold text-slate-200 text-sm">{book.quantidadeDisponivel}/{book.quantidadeTotal}</p>
            </div>
            <div className="bg-slate-800/60 border border-white/5 rounded-xl col-span-2 p-3">
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                <MapPin size={12} /> <span>Localização</span>
              </div>
              <p className="font-semibold text-slate-200 text-sm">{book.localizacao}</p>
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-300">
            <p>A reserva ficará disponível por até <strong className="text-blue-200">48 horas</strong> para retirada presencial no acervo do Atlas.</p>
          </div>

          {feedback && (
            <div className={`rounded-xl p-4 text-sm font-medium border ${
              feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25' :
              feedback.type === 'error' ? 'bg-red-500/10 text-red-300 border-red-500/25' :
              'bg-amber-500/10 text-amber-300 border-amber-500/25'
            }`}>
              {feedback.type === 'success' && feedback.position && (
                <p>Você está em <strong>{feedback.position}º lugar</strong> na fila de espera.</p>
              )}
              {feedback.message}
              {feedback.type === 'info' && (
                <button
                  onClick={() => { onClose(); navigate('/login'); }}
                  className="block mt-2 text-blue-400 underline font-semibold"
                >
                  Ir para o login
                </button>
              )}
            </div>
          )}

          {!feedback && (
            <div>
              {isAvailable ? (
                <button
                  onClick={handleReserve}
                  disabled={loading || alreadyReserved}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl py-3 transition-all shadow-lg shadow-blue-900/40"
                >
                  <CheckCircle size={18} />
                  {loading ? 'Processando...' : alreadyReserved ? 'Já reservado' : 'Reservar livro'}
                </button>
              ) : (
                <button
                  onClick={handleQueue}
                  disabled={loading || alreadyInQueue}
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold rounded-xl py-3 transition-all shadow-lg shadow-purple-900/40"
                >
                  <Clock size={18} />
                  {loading ? 'Processando...' : alreadyInQueue ? 'Já na fila' : 'Entrar na fila de espera'}
                </button>
              )}
              {!currentUser && (
                <button
                  onClick={() => { onClose(); navigate('/login'); }}
                  className="w-full flex items-center justify-center gap-2 mt-2 border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium rounded-xl py-2.5 transition-all text-sm"
                >
                  <LogIn size={16} />
                  Fazer login para continuar
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
