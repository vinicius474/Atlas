import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, BookOpen, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Book, BookCategory, BookStatus } from '../data/types';
import BookCard from '../components/BookCard';
import BookDetailsModal from '../components/BookDetailsModal';

const CATEGORIES: BookCategory[] = [
  'Tecnologia', 'Engenharia de Software', 'Administração', 'Matemática',
  'Literatura', 'História', 'Comunicação', 'Design', 'Banco de Dados', 'Programação',
];

const STATUS_OPTIONS: { value: BookStatus | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos os status' },
  { value: 'disponivel', label: 'Disponível' },
  { value: 'emprestado', label: 'Emprestado' },
  { value: 'reservado', label: 'Reservado' },
];

export default function CatalogPage() {
  const { books } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BookCategory | 'todas'>('todas');
  const [status, setStatus] = useState<BookStatus | 'todos'>('todos');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const filtered = useMemo(() => {
    return books.filter(book => {
      const matchSearch = !search || [book.titulo, book.autor, book.codigo].some(
        f => f.toLowerCase().includes(search.toLowerCase())
      );
      const matchCategory = category === 'todas' || book.categoria === category;
      const matchStatus = status === 'todos' || book.status === status;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [books, search, category, status]);

  const clearFilters = () => { setSearch(''); setCategory('todas'); setStatus('todos'); };
  const hasFilters = search || category !== 'todas' || status !== 'todos';

  return (
    <div className="min-h-screen bg-atlas-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-100">Mapa do Acervo</h1>
          <p className="text-slate-400 mt-1">Pesquise por título, autor ou categoria e veja em tempo real a disponibilidade dos livros.</p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Pesquisar por título, autor ou código..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <SlidersHorizontal size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as BookCategory | 'todas')}
                  className="pl-8 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none"
                >
                  <option value="todas">Todas as categorias</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as BookStatus | 'todos')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>
          {hasFilters && (
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
              <p className="text-sm text-slate-400">
                <span className="font-semibold text-slate-200">{filtered.length}</span> livro(s) encontrado(s)
              </p>
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 font-medium transition-colors"
              >
                <X size={13} /> Limpar filtros
              </button>
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">Nenhum livro encontrado.</p>
            <p className="text-slate-600 text-sm mt-1">Tente alterar os filtros ou o termo de busca.</p>
            <button onClick={clearFilters} className="mt-4 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(book => (
              <BookCard key={book.id} book={book} onViewDetails={setSelectedBook} />
            ))}
          </div>
        )}
      </div>

      <BookDetailsModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </div>
  );
}
