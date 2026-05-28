import type { ReactNode } from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  highlight,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  highlight?: boolean;
}) => (
  <article
    className={`rounded-2xl border p-4 shadow-soft sm:rounded-3xl ${
      highlight
        ? 'border-brand-navy/25 bg-brand-navy text-white'
        : 'border-brand-border bg-brand-card text-brand-text'
    }`}
  >
    <div className="mb-2 flex items-start justify-between gap-2">
      <h3 className={`text-xs font-semibold uppercase tracking-[0.03em] ${highlight ? 'text-white/80' : 'text-brand-muted'}`}>
        {title}
      </h3>
      {icon && <span className={highlight ? 'text-brand-yellow' : 'text-brand-navy'}>{icon}</span>}
    </div>
    <p className={`text-3xl font-bold leading-tight sm:text-4xl ${highlight ? 'text-white' : 'text-brand-text'}`}>{value}</p>
    {subtitle && <p className={`mt-1 text-xs sm:text-sm ${highlight ? 'text-white/80' : 'text-brand-muted'}`}>{subtitle}</p>}
  </article>
);

export const SectionTitle = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-3 sm:mb-4">
    <h2 className="text-2xl font-bold text-brand-text sm:text-3xl">{title}</h2>
    {subtitle && <p className="mt-1 text-sm text-brand-muted sm:text-base">{subtitle}</p>}
  </div>
);

export const EmptyState = ({ text }: { text: string }) => (
  <div className="rounded-2xl border border-dashed border-brand-border bg-white/70 p-4 text-sm text-brand-muted">{text}</div>
);
