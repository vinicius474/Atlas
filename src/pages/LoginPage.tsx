import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, LogIn, User, Briefcase, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { login, currentUser } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (currentUser) {
    if (currentUser.role === 'funcionario') navigate('/admin', { replace: true });
    else navigate('/minha-biblioteca', { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await login(email.trim(), senha);
    if (!ok) {
      setError('E-mail ou senha inválidos. Tente novamente.');
    }
    setLoading(false);
  };

  const fillAluno = () => { setEmail('aluno@campus.com'); setSenha('123456'); setError(''); };
  const fillFuncionario = () => { setEmail('funcionario@campus.com'); setSenha('123456'); setError(''); };

  return (
    <div className="min-h-screen bg-atlas-navy flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 atlas-grid-bg" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-blue-800/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-3 group">
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-3.5 shadow-2xl shadow-blue-900/60 group-hover:scale-105 transition-transform">
              <Compass size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Acessar o Atlas</h1>
              <p className="text-slate-400 mt-1 text-sm">Entre e continue sua jornada pelo conhecimento.</p>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="grid grid-cols-2 gap-2 mb-6">
            <button
              type="button"
              onClick={fillAluno}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-blue-100 bg-blue-50 text-blue-700 text-sm font-medium hover:border-blue-300 transition-colors"
            >
              <User size={15} /> Entrar como aluno
            </button>
            <button
              type="button"
              onClick={fillFuncionario}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-amber-100 bg-amber-50 text-amber-700 text-sm font-medium hover:border-amber-300 transition-colors"
            >
              <Briefcase size={15} /> Entrar como funcionário
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400">ou insira seus dados</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 transition-shadow"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 pr-12 transition-shadow"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-all text-base shadow-lg shadow-blue-200 hover:shadow-blue-300"
            >
              <LogIn size={18} />
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <Link
              to="/acervo"
              className="text-sm text-gray-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-1.5"
            >
              <MapPin size={13} /> Consultar acervo sem fazer login
            </Link>
          </div>
        </div>

        <div className="mt-5 bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-blue-300 backdrop-blur-sm">
          <p className="font-semibold mb-1 text-white">Credenciais de teste:</p>
          <p>Aluno: aluno@campus.com / 123456</p>
          <p>Funcionário: funcionario@campus.com / 123456</p>
        </div>
      </div>
    </div>
  );
}
