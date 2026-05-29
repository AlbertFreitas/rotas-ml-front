import { ExternalLink, Mail, MapPin, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/nova-rota', label: 'Nova rota' },
  { to: '/rotas', label: 'Rotas' },
  { to: '/relatorios', label: 'Relatórios' },
  { to: '/configuracoes', label: 'Configurações' },
];

export const AppFooter = () => {
  return (
    <footer className="mt-8 overflow-hidden rounded-2xl border border-brand-navy/40 bg-brand-navy text-white shadow-soft sm:rounded-3xl">
      <div className="grid gap-6 px-5 py-6 sm:px-6 lg:grid-cols-4 lg:gap-8 lg:px-8">
        <section>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-yellow text-brand-navy">
              <Truck size={18} />
            </div>
            <div>
              <p className="text-lg font-bold">Rota Líquida</p>
              <p className="text-xs text-white/70">Gestão financeira de rotas para entregadores.</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Controle ganhos, combustível, km rodados e lucro líquido com clareza.
          </p>
        </section>

        <section>
          <h3 className="text-sm font-bold uppercase tracking-[0.05em] text-brand-yellow">Produto</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-10 items-center rounded-md text-white/85 transition hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-bold uppercase tracking-[0.05em] text-brand-yellow">Contato</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" /> São Luís - MA
            </li>
            <li>
              <a
                href="mailto:freitasalbert4@gmail.com"
                className="inline-flex min-h-10 items-center gap-2 rounded-md transition hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <Mail size={16} /> freitasalbert4@gmail.com
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-md transition hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <ExternalLink size={16} /> @albert.dsf
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-bold uppercase tracking-[0.05em] text-brand-yellow">Desenvolvedor</h3>
          <p className="mt-3 text-sm font-semibold text-white">Albert Freitas</p>
          <ul className="mt-3 flex flex-wrap items-center gap-2">
            <li>
              <a
                href="https://github.com/AlbertFreitas"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Albert Freitas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/90 transition hover:border-brand-yellow hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <span className="text-xs font-bold">GH</span>
              </a>
            </li>
            <li>
              <a
                href="https://linkedin.com/in/albert-freitas-a56a62280/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Albert Freitas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/90 transition hover:border-brand-yellow hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <span className="text-xs font-bold">IN</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Albert Freitas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/90 transition hover:border-brand-yellow hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <span className="text-xs font-bold">IG</span>
              </a>
            </li>
            <li>
              <a
                href="mailto:freitasalbert4@gmail.com"
                aria-label="Enviar email para Albert Freitas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/90 transition hover:border-brand-yellow hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow/70"
              >
                <Mail size={17} />
              </a>
            </li>
          </ul>
        </section>
      </div>

      <div className="border-t border-white/15 bg-black/10 px-5 py-3 text-center text-xs text-white/75 sm:px-6 sm:text-sm">
        © 2026 Rota Líquida • Desenvolvido por Albert Freitas • v1.1.0
      </div>
    </footer>
  );
};
