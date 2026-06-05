import { useEffect, useRef, type ReactNode } from 'react';
import { AlertTriangle, CalendarDays, FileText, Gauge, ReceiptText, X } from 'lucide-react';
import type { RouteRecord } from '../../types/api';
import {
  formatCurrency,
  formatCurrencyPerKm,
  formatDateBR,
  formatDateTimeBR,
  formatKm,
  formatLiters,
  formatNumber,
} from '../../utils/format';

type RouteDetailsModalProps = {
  route: RouteRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: () => void;
};

export const RouteDetailsModal = ({ route, open, onOpenChange, onEdit }: RouteDetailsModalProps) => {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onOpenChange, open]);

  useEffect(() => {
    if (open) return;
    previousFocusRef.current?.focus();
  }, [open]);

  if (!open || !route) return null;

  const isCanceled = route.status === 'CANCELADA';
  const netAmount = Number(route.net_amount);

  return (
    <div className="fixed inset-0 z-[80] bg-brand-text/55 backdrop-blur-[2px]" role="presentation">
      <div className="flex min-h-full items-end justify-center p-0 md:items-center md:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="route-details-title"
          aria-describedby="route-details-subtitle"
          className="max-h-[92vh] w-full overflow-hidden rounded-t-[28px] border border-brand-border bg-white shadow-soft md:max-w-4xl md:rounded-[28px]"
        >
          <div className="sticky top-0 z-10 border-b border-brand-border bg-white/95 px-5 py-4 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.05em] text-brand-muted">Detalhes da rota</p>
                <h2 id="route-details-title" className="mt-1 text-2xl font-bold text-brand-text">
                  {route.route_name}
                </h2>
                <p id="route-details-subtitle" className="mt-1 text-sm text-brand-muted">
                  {formatDateBR(route.route_date)} • {isCanceled ? 'Rota cancelada' : 'Rota concluída'}
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Fechar detalhes da rota"
                onClick={() => onOpenChange(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-5 py-5">
            {isCanceled && (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>Esta rota foi cancelada. O sistema considerou automaticamente 40% do valor bruto.</p>
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Resumo da rota" icon={<ReceiptText size={16} />}>
                <MetricRow label="Nome / identificação" value={route.route_name} />
                <MetricRow label="Data" value={formatDateBR(route.route_date)} />
                <MetricRow
                  label="Status"
                  value={
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isCanceled ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {isCanceled ? 'Cancelada' : 'Concluída'}
                    </span>
                  }
                />
                <MetricRow label="Criada em" value={formatDateTimeBR(route.createdAt)} />
                <MetricRow label="Atualizada em" value={formatDateTimeBR(route.updatedAt)} />
              </SectionCard>

              <SectionCard title="Valores financeiros" icon={<CalendarDays size={16} />}>
                <MetricRow label="Valor bruto" value={formatCurrency(Number(route.gross_amount))} />
                <MetricRow label="Valor considerado" value={formatCurrency(Number(route.considered_amount))} />
                <MetricRow label="Gasto com gasolina" value={formatCurrency(Number(route.fuel_cost))} />
                <MetricRow
                  label="Lucro líquido"
                  value={
                    <span
                      className={
                        netAmount > 0 ? 'font-semibold text-green-700' : netAmount < 0 ? 'font-semibold text-red-700' : 'font-semibold text-brand-text'
                      }
                    >
                      {formatCurrency(netAmount)}
                    </span>
                  }
                />
              </SectionCard>

              <SectionCard title="Rodagem e consumo" icon={<Gauge size={16} />}>
                <MetricRow label="Km rodados" value={formatKm(Number(route.km))} />
                <MetricRow label="Consumo do veículo" value={`${formatNumber(Number(route.consumption_km_l))} km/l`} />
                <MetricRow label="Valor da gasolina" value={formatCurrency(Number(route.fuel_price))} />
                <MetricRow label="Litros gastos" value={formatLiters(Number(route.fuel_liters))} />
                <MetricRow label="Custo por km" value={formatCurrencyPerKm(Number(route.cost_per_km))} />
                <MetricRow label="Lucro por km" value={formatCurrencyPerKm(Number(route.profit_per_km))} />
              </SectionCard>

              <SectionCard title="Observações" icon={<FileText size={16} />}>
                <p className="text-sm leading-relaxed text-brand-text">
                  {route.notes?.trim() || 'Nenhuma observação registrada para esta rota.'}
                </p>
              </SectionCard>
            </div>
          </div>

          <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-brand-border bg-white/95 px-5 py-4 backdrop-blur sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="min-h-12 rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
            >
              Fechar
            </button>

            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="min-h-12 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
              >
                Editar rota
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <section className="rounded-2xl border border-brand-border bg-brand-card p-4">
    <div className="mb-3 flex items-center gap-2 text-brand-navy">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-page">{icon}</span>
      <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-brand-text">{title}</h3>
    </div>
    <div className="space-y-3">{children}</div>
  </section>
);

const MetricRow = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="flex flex-col gap-1 border-b border-brand-border/70 pb-3 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
    <span className="text-sm text-brand-muted">{label}</span>
    <span className="text-sm font-semibold text-brand-text sm:text-right">{value}</span>
  </div>
);
