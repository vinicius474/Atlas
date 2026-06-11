import { useState } from 'react';
import { Plus, Pencil, Trash2, BookOpen, X, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Book, BookCategory } from '../../data/types';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationModal from '../../components/ConfirmationModal';

const CATEGORIES: BookCategory[] = [
  'Tecnologia', 'Engenharia de Software', 'Administração', 'Matemática',
  'Literatura', 'História', 'Comunicação', 'Design', 'Banco de Dados', 'Programação',
];

const EMPTY_FORM = {
  titulo: '', autor: '', categoria: 'Tecnologia' as BookCategory,
  codigo: '', descricao: '', quantidadeTotal: 1, quantidadeDisponivel: 1,
  localizacao: '', status: 'disponivel' as Book['status'],
};

type Toast = { type: 'success' | 'error'; message: string };

const inputClass = "w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors";
const selectClass = "w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm";

export default function ManageBooks() {
  const { books, addBook, updateBook, removeBook } = useApp();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = books.filter(b =>
    !search || [b.titulo, b.autor, b.codigo].some(f => f.toLowerCase().includes(search.toLowerCase()))
  );

  const openCreate = () => {
    setForm({ ...EMPTY_FORM });
    setEditingBook(null);
    setShowForm(true);
  };

  const openEdit = (book: Book) => {
    setForm({
      titulo: book.titulo, autor: book.autor, categoria: book.categoria,
      codigo: book.codigo, descricao: book.descricao,
      quantidadeTotal: book.quantidadeTotal, quantidadeDisponivel: book.quantidadeDisponivel,
      localizacao: book.localizacao, status: book.status,
    });
    setEditingBook(book);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBook) {
      updateBook(editingBook.id, form);
      showToast('success', 'Livro atualizado com sucesso.');
    } else {
      addBook(form);
      showToast('success', 'Livro cadastrado com sucesso.');
    }
    setShowForm(false);
    setEditingBook(null);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    removeBook(deleteId);
    setDeleteId(null);
    showToast('success', 'Livro removido do acervo.');
  };

  const set = (key: keyof typeof form, val: string | number) =>
    setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        {toast && (
          <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${
            toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}>
            <CheckCircle size={16} /> {toast.message}
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Gerenciar Acervo</h1>
            <p className="text-slate-400 text-sm mt-1">{books.length} livros cadastrados</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-900/40"
          >
            <Plus size={16} /> Cadastrar livro
          </button>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl mb-6 p-4">
          <input
            type="text"
            placeholder="Pesquisar por título, autor ou código..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[2fr,1fr,1fr,1fr,auto] gap-4 px-5 py-3 bg-slate-800/60 border-b border-white/10 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <span>Livro</span><span>Categoria</span><span>Exemplares</span><span>Status</span><span>Ações</span>
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">Nenhum livro encontrado.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.map(book => (
                <div key={book.id} className="flex flex-col md:grid md:grid-cols-[2fr,1fr,1fr,1fr,auto] gap-2 md:gap-4 px-5 py-4 hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-500/15 rounded-lg flex items-center justify-center shrink-0">
                      <BookOpen size={16} className="text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-100 text-sm truncate">{book.titulo}</p>
                      <p className="text-xs text-slate-500">{book.autor} · {book.codigo}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm text-slate-400">{book.categoria}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm text-slate-400">{book.quantidadeDisponivel}/{book.quantidadeTotal}</span>
                  </div>
                  <div className="flex items-center">
                    <StatusBadge status={book.status} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(book)} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all" title="Editar">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteId(book.id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Excluir">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-slate-900 border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-lg font-bold text-slate-100">{editingBook ? 'Editar Livro' : 'Cadastrar Livro'}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Título', key: 'titulo', type: 'text', col2: true },
                { label: 'Autor', key: 'autor', type: 'text' },
                { label: 'Código', key: 'codigo', type: 'text' },
              ].map(f => (
                <div key={f.key} className={f.col2 ? 'sm:col-span-2' : ''}>
                  <label className="block text-sm font-medium text-slate-300 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    value={form[f.key as keyof typeof form] as string}
                    onChange={e => set(f.key as keyof typeof form, e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Categoria</label>
                <select value={form.categoria} onChange={e => set('categoria', e.target.value as BookCategory)} className={selectClass}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Localização</label>
                <input type="text" value={form.localizacao} onChange={e => set('localizacao', e.target.value)} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Qtd. Total</label>
                <input type="number" min={1} value={form.quantidadeTotal} onChange={e => set('quantidadeTotal', Number(e.target.value))} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Qtd. Disponível</label>
                <input type="number" min={0} value={form.quantidadeDisponivel} onChange={e => set('quantidadeDisponivel', Number(e.target.value))} required className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1">Descrição</label>
                <textarea rows={3} value={form.descricao} onChange={e => set('descricao', e.target.value)} required
                  className={`${inputClass} resize-none`} />
              </div>
              <div className="sm:col-span-2 flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium text-sm transition-all">
                  Cancelar
                </button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-900/40">
                  {editingBook ? 'Salvar alterações' : 'Cadastrar livro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={!!deleteId}
        title="Remover livro"
        message="Tem certeza que deseja remover este livro do acervo? Esta ação não pode ser desfeita."
        confirmLabel="Sim, remover"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
