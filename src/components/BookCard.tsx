import { Book } from '../data/types';
import { BookOpen, MapPin, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface BookCardProps {
  book: Book;
  onViewDetails: (book: Book) => void;
}

export default function BookCard({ book, onViewDetails }: BookCardProps) {
  return (
    <div className="bg-slate-900/80 border border-white/10 rounded-2xl hover:bg-slate-800/80 hover:border-white/20 transition-all p-5 flex flex-col gap-3 group">
      <div className="flex items-start gap-3">
        <div className="w-12 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-blue-900/60 group-hover:from-blue-500 group-hover:to-blue-700 transition-all">
          <BookOpen size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-100 text-sm leading-tight line-clamp-2">{book.titulo}</h3>
          <p className="text-xs text-slate-400 mt-1">{book.autor}</p>
          <span className="inline-block mt-1.5 text-xs bg-amber-500/10 text-amber-300 rounded-full px-2.5 py-0.5 font-semibold border border-amber-500/20">
            {book.categoria}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <Users size={11} />
          <span>{book.quantidadeDisponivel}/{book.quantidadeTotal} disponíveis</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin size={11} />
          <span className="truncate max-w-[120px]">{book.localizacao.split(' - ')[0]}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <StatusBadge status={book.status} />
        <button
          onClick={() => onViewDetails(book)}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
        >
          Ver detalhes →
        </button>
      </div>
    </div>
  );
}
