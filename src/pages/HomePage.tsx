import { Link } from 'react-router-dom';
import { Compass, Search, Clock, BarChart2, CheckCircle, BookMarked, Users, ArrowRight, MapPin } from 'lucide-react';

const BENEFITS = [
  { icon: Search, title: 'Mapa do Acervo', desc: 'Pesquise livros por título, autor ou categoria e encontre rapidamente o que precisa.', color: 'blue' },
  { icon: CheckCircle, title: 'Reservas Inteligentes', desc: 'Reserve exemplares disponíveis diretamente pela plataforma.', color: 'green' },
  { icon: Clock, title: 'Rota de Espera', desc: 'Entre automaticamente na fila quando um livro estiver indisponível.', color: 'purple' },
  { icon: BookMarked, title: 'Controle de Empréstimos', desc: 'Acompanhe prazos, histórico, devoluções e status em tempo real.', color: 'amber' },
  { icon: BarChart2, title: 'Painel Atlas', desc: 'Gerencie acervo, usuários, reservas e devoluções com visão estratégica.', color: 'indigo' },
  { icon: Users, title: 'Acessos Personalizados', desc: 'Perfis diferenciados para alunos, professores e funcionários.', color: 'blue' },
];

const STATS = [
  { label: 'Livros no acervo', value: '12+' },
  { label: 'Categorias', value: '10' },
  { label: 'Usuários ativos', value: '6' },
  { label: 'Empréstimos registrados', value: '6' },
];

const ICON_COLORS: Record<string, string> = {
  blue:   'bg-blue-500/15 text-blue-400',
  green:  'bg-emerald-500/15 text-emerald-400',
  purple: 'bg-purple-500/15 text-purple-400',
  amber:  'bg-amber-500/15 text-amber-400',
  indigo: 'bg-indigo-500/15 text-indigo-400',
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-atlas-navy">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 atlas-grid-bg" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-800/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-28 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/15 text-blue-300 text-xs font-bold rounded-full px-4 py-1.5 mb-8 border border-blue-500/25 uppercase tracking-widest">
            <MapPin size={11} />
            Sistema Inteligente de Gestão de Acervo
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6 max-w-4xl mx-auto">
            Bem-vindo ao{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-300 to-sky-300">
              Atlas
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Explore o acervo, reserve livros e acompanhe seus empréstimos em uma plataforma inteligente de gestão acadêmica.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/acervo"
              className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all text-base shadow-2xl shadow-blue-900/60 hover:-translate-y-0.5"
            >
              <Compass size={18} />
              Explorar Acervo
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 px-8 py-3.5 border border-white/15 hover:border-white/30 text-slate-300 hover:text-white font-semibold rounded-xl transition-all text-base hover:bg-white/5"
            >
              Acessar Sistema
              <ArrowRight size={16} />
            </Link>
          </div>

          <p className="mt-10 text-slate-600 text-sm italic">
            "Explore o conhecimento com mais clareza."
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 pb-16 relative z-10">
        <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-xl grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/10">
          {STATS.map((s) => (
            <div key={s.label} className="p-6 text-center">
              <p className="text-3xl font-extrabold text-amber-400">{s.value}</p>
              <p className="text-sm text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-100 mb-3">Tudo que você precisa em um só lugar</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Gestão acadêmica, reservas e empréstimos em uma única rota.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((b) => (
            <div key={b.title} className="bg-slate-900/80 border border-white/10 rounded-2xl p-6 hover:bg-slate-800/80 hover:border-white/20 transition-all group">
              <div className={`w-12 h-12 ${ICON_COLORS[b.color]} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <b.icon size={22} />
              </div>
              <h3 className="font-bold text-slate-100 mb-2">{b.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden border-t border-white/5">
        <div className="absolute inset-0 atlas-dots-bg opacity-40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/15 rounded-2xl border border-blue-500/25 mb-6">
            <Compass size={26} className="text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Do acervo à devolução, tudo guiado pelo Atlas.
          </h2>
          <p className="text-slate-400 mb-10 text-lg">
            Seu acervo organizado como um mapa. Acesse agora e comece sua jornada.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/acervo"
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-blue-900/40 hover:-translate-y-0.5"
            >
              Explorar acervo
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 border border-white/15 hover:border-white/30 text-slate-300 hover:text-white font-semibold rounded-xl transition-all hover:bg-white/5"
            >
              Acessar o Atlas
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 rounded-lg p-1.5">
              <Compass size={14} className="text-white" />
            </div>
            <span className="text-white font-bold text-sm">Atlas</span>
            <span className="text-slate-600 text-xs">· Sistema Inteligente de Gestão de Acervo</span>
          </div>
          <p className="text-xs text-slate-600">Projeto acadêmico — Engenharia de Software</p>
        </div>
      </footer>
    </div>
  );
}
