import { useState } from 'react';
import { Truck, ShieldCheck, LogIn, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SystemFooter } from '../components/SystemFooter';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { loginWithGoogle, loginInDemoMode } = useAuth();

  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setError('');
    setLoadingGoogle(true);

    try {
      await loginWithGoogle();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no login com Google.');
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoadingDemo(true);

    try {
      await loginInDemoMode();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no login demo.');
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-page p-6">
      <div className="w-full max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="glass-card relative overflow-hidden p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-yellow/30 blur-2xl" />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-navy/10 blur-3xl" />
            <div className="relative">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-yellow text-brand-navy">
                  <Truck />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-brand-navy">Rota Líquida</h1>
                  <p className="text-lg text-brand-muted">Gestão financeira para entregadores</p>
                </div>
              </div>
              <h2 className="text-3xl font-semibold text-brand-text">Controle completo das suas rotas</h2>
              <p className="mt-4 text-lg text-brand-muted">
                Cadastre rotas, monitore lucro por km, compare períodos e acompanhe sua performance financeira.
              </p>
              <div className="mt-8 grid gap-3 text-brand-text">
                <div className="glass-card flex items-center gap-3 px-4 py-3">
                  <ShieldCheck className="text-brand-green" /> Segurança com JWT e Firebase
                </div>
                <div className="glass-card flex items-center gap-3 px-4 py-3">
                  <Sparkles className="text-brand-orange" /> Painéis de análise em tempo real
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-10">
            <h3 className="text-3xl font-bold text-brand-text">Entrar</h3>
            <p className="mt-2 text-brand-muted">Use sua conta Firebase ou entre em modo demonstração.</p>

            {error && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
            )}

            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loadingGoogle || loadingDemo}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-brand-navy text-lg font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                <LogIn size={20} />
                {loadingGoogle ? 'Entrando...' : 'Entrar com Google (Firebase)'}
              </button>

              <button
                type="button"
                onClick={handleDemo}
                disabled={loadingGoogle || loadingDemo}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-brand-border bg-white text-lg font-semibold text-brand-text transition hover:bg-slate-50 disabled:opacity-50"
              >
                {loadingDemo ? 'Carregando demo...' : 'Entrar em modo demonstração'}
              </button>
            </div>
          </div>
        </div>

        <SystemFooter className="mt-4" />
      </div>
    </div>
  );
};
