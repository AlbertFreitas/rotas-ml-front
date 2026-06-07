import { useState, type ReactNode } from 'react';
import { BarChart3, Gauge, LineChart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BrandMark, BrandWordmark } from '../components/BrandLogo';
import { AUTH_MESSAGES } from '../constants/feedbackMessages';
import { useAuth } from '../context/AuthContext';
import { dismissToast, showApiErrorToast, showLoading, showSuccess } from '../lib/toast';
import { getUserErrorMessage } from '../utils/apiError';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithGoogle, loginInDemoMode } = useAuth();
  const redirectTo = typeof location.state?.from === 'string' ? location.state.from : '/';

  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setError('');
    setLoadingGoogle(true);
    const loadingToastId = showLoading(AUTH_MESSAGES.googleLoading);

    try {
      await loginWithGoogle();
      dismissToast(loadingToastId);
      showSuccess(AUTH_MESSAGES.googleSuccess);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      dismissToast(loadingToastId);
      setError(getUserErrorMessage(err, AUTH_MESSAGES.googleError.title));
      showApiErrorToast(err, AUTH_MESSAGES.googleError);
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoadingDemo(true);
    const loadingToastId = showLoading(AUTH_MESSAGES.demoLoading);

    try {
      await loginInDemoMode();
      dismissToast(loadingToastId);
      showSuccess(AUTH_MESSAGES.demoSuccess);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      dismissToast(loadingToastId);
      setError(getUserErrorMessage(err, 'Não foi possível entrar no modo demonstração.'));
      showApiErrorToast(err, {
        title: 'Não foi possível entrar no modo demonstração.',
        description: 'Tente novamente em alguns instantes.',
      });
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_8%_12%,#f6f9ff_0%,#edf3fb_42%,#e6edf7_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-5 py-6 sm:px-6 lg:px-8">
        <section className="mb-5">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11 shadow-soft sm:h-12 sm:w-12 lg:hidden" />
            <BrandWordmark className="hidden h-12 lg:block" />
            <div className="lg:hidden">
              <p className="text-2xl font-bold leading-tight text-brand-navy sm:text-3xl">SobraRota</p>
              <p className="text-xs text-brand-muted sm:text-sm">Gestão financeira para entregadores</p>
            </div>
          </div>

          <p className="mt-4 text-sm font-semibold text-brand-navy sm:text-base">
            Veja quanto sobra de verdade em cada rota.
          </p>
          <h1 className="mt-1 text-[1.7rem] font-bold leading-tight text-brand-text sm:text-[2rem] lg:text-[2.3rem]">
            <span className="lg:hidden">Saiba quanto realmente sobra em cada rota.</span>
            <span className="hidden lg:inline">Controle seu lucro real em cada entrega.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
            <span className="lg:hidden">
              Registre suas entregas, calcule combustível e acompanhe seu lucro líquido sem depender de planilhas.
            </span>
            <span className="hidden lg:inline">
              Acompanhe combustível, km rodados, lucro líquido e relatórios financeiros em um só lugar.
            </span>
          </p>
        </section>

        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          <section className="order-1 rounded-2xl border border-brand-border bg-white px-5 py-6 shadow-soft sm:px-6 lg:order-2">
            <h2 className="text-2xl font-bold text-brand-text sm:text-3xl">Acesse sua conta</h2>
            <p className="mt-1.5 text-sm text-brand-muted sm:text-base">
              Entre para acompanhar suas rotas, relatórios e histórico financeiro.
            </p>

            {error && (
              <div
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loadingGoogle || loadingDemo}
                aria-label="Continuar com Google"
                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 text-[15px] font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <GoogleIcon />
                {loadingGoogle ? 'Entrando...' : 'Continuar com Google'}
              </button>

              <div className="flex items-center gap-3 py-0.5">
                <div className="h-px flex-1 bg-brand-border" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-muted">ou</span>
                <div className="h-px flex-1 bg-brand-border" />
              </div>

              <button
                type="button"
                onClick={handleDemo}
                disabled={loadingGoogle || loadingDemo}
                aria-label="Entrar em modo demonstração"
                className="h-12 w-full rounded-xl border border-brand-border bg-brand-card px-4 text-[15px] font-semibold text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingDemo ? 'Preparando demonstração...' : 'Entrar em modo demonstração'}
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-brand-muted sm:text-sm">
              Teste o SobraRota com dados fictícios antes de começar.
            </p>
          </section>

          <section className="order-2 rounded-2xl border border-brand-border/70 bg-brand-card/70 px-5 py-5 shadow-soft sm:px-6 lg:order-1">
            <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-brand-muted">Recursos principais</h3>
            <p className="mt-1 text-sm text-brand-text">
              Controle combustível, km rodados e lucro líquido em poucos segundos.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <BenefitChip icon={<LineChart size={16} />} text="Lucro líquido automático" />
              <BenefitChip icon={<Gauge size={16} />} text="Custo por km" />
              <BenefitChip icon={<BarChart3 size={16} />} text="Comparativo mensal" />
              <BenefitChip icon={<BarChart3 size={16} />} text="Relatórios exportáveis" />
            </div>
            <p className="mt-3 text-xs text-brand-muted">
              Entenda se cada rota realmente valeu a pena.
            </p>
          </section>
        </div>

        <footer className="mt-4 text-center text-xs text-brand-muted sm:text-sm">
          SobraRota v1.1.2 • Desenvolvido por Albert Freitas •{' '}
          <a
            href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
            target="_blank"
            rel="noopener noreferrer"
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
  <div className="flex min-h-12 items-center gap-2 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-text sm:text-sm">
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
