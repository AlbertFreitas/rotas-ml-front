import { BarChart3, House, LogOut, PlusCircle, Route } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandLogo';

const desktopNav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/nova-rota', label: 'Nova rota' },
  { to: '/rotas', label: 'Rotas' },
  { to: '/relatorios', label: 'Relatórios' },
  { to: '/configuracoes', label: 'Configurações' },
];

const mobileNav = [
  { to: '/dashboard', label: 'Início', icon: House },
  { to: '/nova-rota', label: 'Nova rota', icon: PlusCircle },
  { to: '/rotas', label: 'Rotas', icon: Route },
  { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
];

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-brand-navy text-white' : 'text-brand-muted hover:bg-white hover:text-brand-text'
  }`;

export const AppShell = () => {
  const { user, isDemo, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-brand-page pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-brand-border bg-brand-navy text-white shadow-soft">
        <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <BrandMark className="h-10 w-10 sm:h-11 sm:w-11" />
            <div>
              <p className="text-lg font-bold leading-tight sm:text-2xl">SobraRota</p>
              <p className="hidden text-xs text-white/80 sm:block">Veja quanto sobra de verdade em cada rota.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isDemo && (
              <span className="hidden rounded-full border border-brand-yellow/60 bg-brand-yellow/15 px-2.5 py-1 text-xs font-bold text-brand-yellow md:inline">
                Demonstração
              </span>
            )}
            <span className="hidden text-sm text-white/85 md:block">{user?.name}</span>
            <button
              type="button"
              onClick={() => logout()}
              aria-label="Sair da conta"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 px-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        <div className="hidden border-t border-white/10 md:block">
          <nav className="mx-auto flex w-full max-w-[1360px] items-center gap-2 px-6 py-2 lg:px-8">
            {desktopNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={navItemClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] px-5 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-brand-border bg-white/95 px-2 py-1.5 backdrop-blur md:hidden">
        <ul className="grid grid-cols-4 gap-1">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-1 py-1 text-[11px] font-semibold transition ${
                    active ? 'bg-brand-navy text-white' : 'text-brand-muted'
                  }`}
                >
                  <Icon size={16} />
                  <span className="mt-0.5">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export const pageCardClass = 'rounded-2xl border border-brand-border bg-brand-card p-4 shadow-soft sm:rounded-3xl sm:p-5';
