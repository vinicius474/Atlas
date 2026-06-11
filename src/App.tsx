import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import AdminSidebar from './components/AdminSidebar';
import AdminMobileNav from './components/AdminMobileNav';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBooks from './pages/admin/ManageBooks';
import AdminLoans from './pages/admin/AdminLoans';
import AdminReturns from './pages/admin/AdminReturns';
import AdminReservations from './pages/admin/AdminReservations';
import AdminQueue from './pages/admin/AdminQueue';
import AdminUsers from './pages/admin/AdminUsers';

function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-atlas-navy">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

function AdminLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-atlas-navy">
      <Header />
      <div className="flex flex-1">
        <AdminSidebar />
        <Outlet />
      </div>
      <AdminMobileNav />
    </div>
  );
}

function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'funcionario') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function ProtectedStudent({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'aluno') return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-4 inline-flex mb-4 shadow-2xl shadow-blue-900/60">
            <Compass size={32} className="text-white animate-spin" />
          </div>
          <p className="text-slate-400 text-sm">Carregando Atlas...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/acervo" element={<CatalogPage />} />
          <Route
            path="/minha-biblioteca"
            element={
              <ProtectedStudent>
                <StudentDashboard />
              </ProtectedStudent>
            }
          />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedAdmin>
              <AdminLayout />
            </ProtectedAdmin>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="acervo" element={<ManageBooks />} />
          <Route path="emprestimos" element={<AdminLoans />} />
          <Route path="devolucoes" element={<AdminReturns />} />
          <Route path="reservas" element={<AdminReservations />} />
          <Route path="fila" element={<AdminQueue />} />
          <Route path="usuarios" element={<AdminUsers />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
