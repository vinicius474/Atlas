import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookMarked, FileText, RotateCcw, CalendarCheck, Clock } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/acervo', label: 'Acervo', icon: BookMarked },
  { to: '/admin/emprestimos', label: 'Empréstimos', icon: FileText },
  { to: '/admin/devolucoes', label: 'Devoluções', icon: RotateCcw },
  { to: '/admin/reservas', label: 'Reservas', icon: CalendarCheck },
  { to: '/admin/fila', label: 'Fila', icon: Clock },
];

export default function AdminMobileNav() {
  const location = useLocation();

  const isActive = (item: typeof NAV_ITEMS[0]) => {
    if (item.exact) return location.pathname === '/admin';
    return location.pathname.startsWith(item.to);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-atlas-navy border-t border-white/10 z-30 flex">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
              active ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <item.icon size={18} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
