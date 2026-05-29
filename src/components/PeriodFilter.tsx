import { monthOptions, yearOptions } from '../utils/period';

interface PeriodFilterProps {
  month: number;
  year: number;
  allPeriods: boolean;
  onMonthChange: (value: number) => void;
  onYearChange: (value: number) => void;
  onAllPeriods: () => void;
  label: string;
}

export const PeriodFilter = ({
  month,
  year,
  allPeriods,
  onMonthChange,
  onYearChange,
  onAllPeriods,
  label,
}: PeriodFilterProps) => {
  return (
    <section className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
      <div className="flex flex-wrap items-end gap-3 md:items-center">
        <div className="w-full sm:w-auto sm:min-w-[170px]">
          <label className="mb-1.5 block text-sm font-semibold text-brand-text">Mês</label>
          <select
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            className="h-12 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
          >
            {monthOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-auto sm:min-w-[150px]">
          <label className="mb-1.5 block text-sm font-semibold text-brand-text">Ano</label>
          <select
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="h-12 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
          >
            {yearOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onAllPeriods}
          className="h-12 w-full rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40 sm:w-auto"
        >
          Todos os períodos
        </button>

        <span className="rounded-full bg-brand-page px-3 py-1.5 text-xs font-semibold text-brand-navy sm:ml-auto">
          Visualizando: {allPeriods ? 'Todos os períodos' : label}
        </span>
      </div>
    </section>
  );
};
