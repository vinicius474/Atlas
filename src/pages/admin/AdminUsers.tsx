import { Users, GraduationCap, Briefcase } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminUsers() {
  const { users, loans, reservations, queue } = useApp();

  const getActiveLoans = (userId: string) =>
    loans.filter(l => l.userId === userId && (l.status === 'em_andamento' || l.status === 'atrasado')).length;

  const getActiveReservations = (userId: string) =>
    reservations.filter(r => r.userId === userId && r.status === 'ativa').length;

  const getQueueCount = (userId: string) =>
    queue.filter(q => q.userId === userId).length;

  const alunos = users.filter(u => u.role === 'aluno');
  const funcionarios = users.filter(u => u.role === 'funcionario');

  return (
    <div className="flex-1 p-6 bg-atlas-navy min-h-screen pb-20 md:pb-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Usuários</h1>
          <p className="text-slate-400 text-sm mt-1">{alunos.length} aluno(s) · {funcionarios.length} funcionário(s)</p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl mb-6 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
            <GraduationCap size={18} className="text-blue-400" />
            <h2 className="font-bold text-slate-100">Alunos</h2>
            <span className="text-xs bg-blue-500/15 text-blue-300 border border-blue-500/25 rounded-full px-2.5 py-0.5 font-medium">{alunos.length}</span>
          </div>
          {alunos.length === 0 ? (
            <div className="text-center py-12"><p className="text-slate-500">Nenhum aluno cadastrado.</p></div>
          ) : (
            <div className="divide-y divide-white/5">
              {alunos.map(user => {
                const activeLoans = getActiveLoans(user.id);
                const activeRes = getActiveReservations(user.id);
                const inQueue = getQueueCount(user.id);
                const hasOverdue = loans.some(l => l.userId === user.id && l.status === 'atrasado');
                return (
                  <div key={user.id} className={`flex items-center gap-4 px-5 py-4 transition-colors ${hasOverdue ? 'bg-red-500/10' : 'hover:bg-slate-800/40'}`}>
                    <div className="w-10 h-10 bg-blue-500/15 rounded-xl flex items-center justify-center shrink-0 font-bold text-blue-300 text-sm">
                      {user.nome.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-100 text-sm">{user.nome}</p>
                        {hasOverdue && <span className="text-xs bg-red-500/15 text-red-300 border border-red-500/25 rounded-full px-2 py-0.5 font-medium">Em atraso</span>}
                      </div>
                      <p className="text-xs text-slate-500">{user.email} · Matrícula: {user.matricula}</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500 shrink-0">
                      <div className="text-center">
                        <p className="font-bold text-slate-300">{activeLoans}</p>
                        <p>Empréstimos</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-slate-300">{activeRes}</p>
                        <p>Reservas</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-slate-300">{inQueue}</p>
                        <p>Na fila</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
            <Briefcase size={18} className="text-emerald-400" />
            <h2 className="font-bold text-slate-100">Funcionários</h2>
            <span className="text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full px-2.5 py-0.5 font-medium">{funcionarios.length}</span>
          </div>
          <div className="divide-y divide-white/5">
            {funcionarios.map(user => (
              <div key={user.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/40 transition-colors">
                <div className="w-10 h-10 bg-emerald-500/15 rounded-xl flex items-center justify-center shrink-0 font-bold text-emerald-300 text-sm">
                  {user.nome.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-100 text-sm">{user.nome}</p>
                  <p className="text-xs text-slate-500">{user.email} · Registro: {user.registro}</p>
                </div>
                <span className="text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full px-2.5 py-1 font-medium">Funcionário</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
