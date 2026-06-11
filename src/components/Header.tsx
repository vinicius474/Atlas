import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Compass, Menu, X, User, LogOut, LayoutDashboard, Library } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isAdmin = currentUser?.role === 'funcionario';

  return (
    <header className="bg-atlas-navy/95 border-b border-white/10 sticky top-0 z-40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-2 group-hover:from-blue-500 group-hover:to-blue-700 transition-all shadow-lg shadow-blue-900/50">
              <Compass size={18} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-extrabold text-white leading-tight tracking-tight">Atlas</p>
              <p className="text-[10px] text-slate-500 leading-tight font-medium tracking-wide">Gestão de Acervo</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/acervo"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                location.pathname === '/acervo'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Library size={15} /> Acervo
            </Link>
            {currentUser && !isAdmin && (
              <Link
                to="/minha-biblioteca"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                  location.pathname === '/minha-biblioteca'
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <User size={15} /> Meu Atlas
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <LayoutDashboard size={15} /> Painel Atlas
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-100">{currentUser.nome}</p>
                  <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 border border-transparent hover:border-red-500/20 font-medium transition-all"
                >
                  <LogOut size={15} /> Sair
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/acervo"
                  className="px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 font-medium transition-all"
                >
                  Consultar acervo
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-lg shadow-blue-900/40"
                >
                  Entrar
                </Link>
              </div>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-atlas-navy px-4 py-3 space-y-1">
          <Link to="/acervo" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
            <Library size={16} /> Acervo
          </Link>
          {currentUser && !isAdmin && (
            <Link to="/minha-biblioteca" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
              <User size={16} /> Meu Atlas
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
              <LayoutDashboard size={16} /> Painel Atlas
            </Link>
          )}
          {currentUser ? (
            <div className="pt-2 border-t border-white/10 mt-2">
              <div className="px-3 py-1 mb-2">
                <p className="text-sm font-semibold text-slate-100">{currentUser.nome}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 w-full">
                <LogOut size={16} /> Sair
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/10 mt-2 space-y-1">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="flex justify-center px-3 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 w-full">
                Entrar
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
