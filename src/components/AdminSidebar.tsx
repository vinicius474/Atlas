import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookMarked, FileText, RotateCcw, CalendarCheck, Users, Clock, Compass
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/acervo', label: 'Gerenciar Acervo', icon: BookMarked },
  { to: '/admin/emprestimos', label: 'Empréstimos', icon: FileText },
  { to: '/admin/devolucoes', label: 'Devoluções', icon: RotateCcw },
  { to: '/admin/reservas', label: 'Reservas', icon: CalendarCheck },
  { to: '/admin/fila', label: 'Fila de Espera', icon: Clock },
  { to: '/admin/usuarios', label: 'Usuários', icon: Users },
];

export default function AdminSidebar() {
  const location = useLocation();

  const isActive = (item: typeof NAV_ITEMS[0]) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  return (
    <aside className="w-64 bg-atlas-navy min-h-[calc(100vh-64px)] shrink-0 hidden md:flex flex-col">
      <div className="p-4 flex-1">
        <div className="flex items-center gap-2.5 px-3 py-3 mb-4 border-b border-white/10">
          <div className="bg-blue-600 rounded-lg p-1.5 shadow-md shadow-blue-900/60">
            <Compass size={15} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">Painel Atlas</p>
            <p className="text-[10px] text-blue-400 leading-tight font-medium tracking-wide">Administração</p>
          </div>
        </div>
        <nav className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                    : 'text-gray-400 hover:bg-white/10 hover:text-gray-200'
                }`}
              >
                <item.icon size={15} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-white/10">
        <p className="text-xs text-gray-600 text-center tracking-wide">Atlas · Gestão de Acervo</p>
      </div>
    </aside>
  );
}
