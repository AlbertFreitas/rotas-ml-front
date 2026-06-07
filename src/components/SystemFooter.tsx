import { ShieldCheck } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa6';

type SystemFooterProps = {
  className?: string;
};

export const SystemFooter = ({ className = '' }: SystemFooterProps) => {
  return (
    <footer
      className={`rounded-xl border border-brand-border bg-white/80 px-4 py-3 text-center text-xs text-brand-muted shadow-soft backdrop-blur sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm ${className}`}
    >
      <p className="font-semibold text-brand-text">SobraRota • Versão 1.1.2</p>
      <p className="mt-1 inline-flex items-center justify-center gap-1.5">
        <ShieldCheck size={14} className="text-brand-navy" />
        <span>Seus dados estão protegidos com autenticação segura e boas práticas de privacidade.</span>
      </p>
      <p className="mt-1 inline-flex flex-wrap items-center justify-center gap-1.5">
        Autor do sistema: <span className="font-semibold text-brand-text">Albert Freitas</span> • Instagram:{' '}
        <a
          href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-brand-navy underline decoration-brand-navy/40 underline-offset-2 transition hover:decoration-brand-navy"
        >
          <FaInstagram size={13} />
          @albert.dsf
        </a>
      </p>
    </footer>
  );
};
