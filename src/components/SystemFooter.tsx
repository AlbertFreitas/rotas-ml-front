type SystemFooterProps = {
  className?: string;
};

export const SystemFooter = ({ className = '' }: SystemFooterProps) => {
  return (
    <footer
      className={`rounded-xl border border-brand-border bg-white/80 px-4 py-3 text-center text-xs text-brand-muted shadow-soft backdrop-blur sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm ${className}`}
    >
      <p className="font-semibold text-brand-text">Rota Líquida • Versão 1.1.0</p>
      <p className="mt-1">Seus dados estão protegidos com autenticação segura e boas práticas de privacidade.</p>
      <p className="mt-1">
        Autor do sistema: <span className="font-semibold text-brand-text">Albert Freitas</span> • Instagram:{' '}
        <a
          href="https://www.instagram.com/albert.dsf?igsh=c3h6Y2M0Z2JyMmRr&utm_source=qr"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-brand-navy underline decoration-brand-navy/40 underline-offset-2 transition hover:decoration-brand-navy"
        >
          @albert.dsf
        </a>
      </p>
    </footer>
  );
};
