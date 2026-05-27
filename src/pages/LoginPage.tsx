import { useState, type ReactNode } from 'react';
import { BarChart3, Gauge, LineChart, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
    <div className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,#f9fbff_0%,#edf2f9_45%,#e7edf7_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-5 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-7">
          <section className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-card px-6 py-7 shadow-soft sm:px-8 sm:py-9">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-yellow/20 blur-2xl" />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-navy/10 blur-3xl" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-yellow text-brand-navy sm:h-14 sm:w-14">
                  <Truck size={24} />
                </div>
                <div>
                  <p className="text-3xl font-bold leading-tight text-brand-navy sm:text-4xl">Rota Líquida</p>
                  <p className="text-sm text-brand-muted sm:text-base">Gestão financeira para entregadores</p>
                </div>
              </div>

              <h1 className="mt-7 text-3xl font-bold leading-tight text-brand-text sm:text-4xl">
                Controle seus ganhos reais em cada rota
              </h1>
              <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">
                <span className="sm:hidden">
                  Acompanhe lucro líquido, combustível, km rodados e comparativos mensais.
                </span>
                <span className="hidden sm:inline">
                  Cadastre entregas, acompanhe gastos com combustível, compare períodos e veja quanto realmente sobrou no bolso.
                </span>
              </p>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                <BenefitChip icon={<LineChart size={16} />} text="Lucro líquido automático" />
                <BenefitChip icon={<Gauge size={16} />} text="Controle por km rodado" />
                <BenefitChip icon={<BarChart3 size={16} />} text="Extrato geral e comparativo mensal" />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-brand-border bg-white px-6 py-7 shadow-soft sm:px-8 sm:py-8">
            <h2 className="text-3xl font-bold text-brand-text">Acesse sua conta</h2>
            <p className="mt-2 text-base text-brand-muted">
              Entre para gerenciar suas rotas, veículos e relatórios.
            </p>

            {error && (
              <div
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loadingGoogle || loadingDemo}
                aria-label="Continuar com Google"
                className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-base font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <GoogleIcon />
                {loadingGoogle ? 'Conectando...' : 'Continuar com Google'}
              </button>

              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-brand-border" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-muted">ou</span>
                <div className="h-px flex-1 bg-brand-border" />
              </div>

              <button
                type="button"
                onClick={handleDemo}
                disabled={loadingGoogle || loadingDemo}
                aria-label="Entrar em modo demonstração"
                className="h-12 w-full rounded-2xl border border-brand-border bg-white px-4 text-base font-semibold text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingDemo ? 'Carregando demonstração...' : 'Entrar em modo demonstração'}
              </button>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-brand-muted sm:text-sm">
              Seus dados financeiros ficam protegidos e vinculados apenas à sua conta.
            </p>
          </section>
        </div>

        <footer className="mt-4 text-center text-xs text-brand-muted sm:text-sm">
          Rota Líquida v1.0.0 • Desenvolvido por Albert Freitas •{' '}
          <a
            href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-brand-muted/60 underline-offset-2 transition hover:text-brand-text"
          >
            Instagram
          </a>
        </footer>
      </div>
    </div>
  );
};

const BenefitChip = ({ icon, text }: { icon: ReactNode; text: string }) => (
  <div className="flex min-h-12 items-center gap-2 rounded-xl border border-brand-border bg-white/85 px-3 py-2 text-sm font-medium text-brand-text">
    <span className="text-brand-navy">{icon}</span>
    <span>{text}</span>
  </div>
);

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
    />
  </svg>
);
