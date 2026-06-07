import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Loader2, TriangleAlert, X } from 'lucide-react';
import { updateRoute, type UpdateRoutePayload } from '../../api/dashboardApi';
import { ROUTE_MESSAGES } from '../../constants/feedbackMessages';
import { dismissToast, showApiErrorToast, showLoading, showSuccess, showWarning } from '../../lib/toast';
import type { RouteRecord, RouteStatus } from '../../types/api';
import { formatCurrency, formatCurrencyPerKm, formatDateBR, formatKm, formatLiters, formatNumber } from '../../utils/format';

const MAX_ROUTE_NOTES = 500;

const toNumber = (value: string | number): number => Number(String(value ?? '').replace(',', '.')) || 0;

type FieldErrors = Partial<
  Record<'routeName' | 'routeDate' | 'routeGross' | 'routeKm' | 'routeConsumption' | 'routeFuelPrice', string>
>;

type RouteEditModalProps = {
  route: RouteRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (route: RouteRecord) => Promise<void> | void;
};

export const RouteEditModal = ({ route, open, onOpenChange, onUpdated }: RouteEditModalProps) => {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [routeName, setRouteName] = useState('');
  const [routeDate, setRouteDate] = useState('');
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('CONCLUIDA');
  const [routeGross, setRouteGross] = useState('');
  const [routeKm, setRouteKm] = useState('');
  const [routeConsumption, setRouteConsumption] = useState('');
  const [routeFuelPrice, setRouteFuelPrice] = useState('');
  const [routeNotes, setRouteNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !route) return;

    setRouteName(route.route_name);
    setRouteDate(route.route_date);
    setRouteStatus(route.status);
    setRouteGross(String(route.gross_amount));
    setRouteKm(String(route.km));
    setRouteConsumption(String(route.consumption_km_l));
    setRouteFuelPrice(String(route.fuel_price));
    setRouteNotes(route.notes ?? '');
    setFieldErrors({});
  }, [open, route]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onOpenChange, open, saving]);

  useEffect(() => {
    if (open) return;
    previousFocusRef.current?.focus();
  }, [open]);

  const preview = useMemo(() => {
    const gross = toNumber(routeGross);
    const km = toNumber(routeKm);
    const consumption = toNumber(routeConsumption);
    const fuelPrice = toNumber(routeFuelPrice);
    const considered = routeStatus === 'CANCELADA' ? gross * 0.4 : gross;
    const liters = consumption > 0 ? km / consumption : 0;
    const fuel = liters * fuelPrice;
    const net = considered - fuel;
    const profitKm = km > 0 ? net / km : 0;
    const costKm = km > 0 ? fuel / km : 0;

    return { gross, km, consumption, fuelPrice, considered, liters, fuel, net, profitKm, costKm };
  }, [routeConsumption, routeFuelPrice, routeGross, routeKm, routeStatus]);

  const hasEnoughData =
    preview.gross > 0 && preview.km > 0 && preview.consumption > 0 && preview.fuelPrice > 0;

  if (!open || !route) return null;

  const validate = () => {
    const nextErrors: FieldErrors = {};

    if (!routeName.trim()) nextErrors.routeName = 'Informe o nome/identificação da rota.';
    if (!routeDate.trim()) nextErrors.routeDate = 'Informe a data da rota.';

    if (nextErrors.routeName || nextErrors.routeDate) {
      setFieldErrors(nextErrors);
      showWarning({
        title: 'Preencha os campos obrigatórios.',
        description: 'Informe a data e a identificação da rota.',
      });
      return false;
    }

    if (toNumber(routeGross) <= 0) {
      nextErrors.routeGross = 'O valor da rota precisa ser maior que zero.';
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.grossInvalid);
      return false;
    }

    if (toNumber(routeKm) <= 0) {
      nextErrors.routeKm = 'A quilometragem precisa ser maior que zero.';
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.kmInvalid);
      return false;
    }

    if (toNumber(routeConsumption) <= 0) {
      nextErrors.routeConsumption = 'O consumo precisa ser maior que zero.';
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.consumptionInvalid);
      return false;
    }

    if (toNumber(routeFuelPrice) <= 0) {
      nextErrors.routeFuelPrice = 'O valor do litro precisa ser maior que zero.';
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.fuelInvalid);
      return false;
    }

    if (routeNotes.trim().length > MAX_ROUTE_NOTES) {
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.notesTooLong);
      return false;
    }

    setFieldErrors({});
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    const loadingToastId = showLoading(ROUTE_MESSAGES.updateLoading);

    const payload: UpdateRoutePayload = {
      routeName: routeName.trim(),
      routeDate,
      status: routeStatus,
      grossAmount: toNumber(routeGross),
      km: toNumber(routeKm),
      consumptionKmL: toNumber(routeConsumption),
      fuelPrice: toNumber(routeFuelPrice),
      notes: routeNotes.trim() || undefined,
    };

    try {
      const updatedRoute = await updateRoute(route.id, payload);
      dismissToast(loadingToastId);
      showSuccess(ROUTE_MESSAGES.updateSuccess);
      await onUpdated(updatedRoute);
      onOpenChange(false);
    } catch (error: unknown) {
      dismissToast(loadingToastId);
      const status = typeof error === 'object' && error && 'response' in error ? (error as { response?: { status?: number } }).response?.status : undefined;
      if (status === 404) {
        showApiErrorToast(error, ROUTE_MESSAGES.routeNotFound);
      } else {
        showApiErrorToast(error, ROUTE_MESSAGES.updateError);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleNotesChange = (value: string) => {
    if (value.length > MAX_ROUTE_NOTES) {
      showWarning(ROUTE_MESSAGES.notesTooLong);
      setRouteNotes(value.slice(0, MAX_ROUTE_NOTES));
      return;
    }

    setRouteNotes(value);
  };

  return (
    <div className="fixed inset-0 z-[85] bg-brand-text/55 backdrop-blur-[2px]" role="presentation" onClick={() => !saving && onOpenChange(false)}>
      <div className="flex min-h-full items-end justify-center p-0 md:items-center md:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="route-edit-title"
          aria-describedby="route-edit-subtitle"
          onClick={(event) => event.stopPropagation()}
          className="max-h-[94vh] w-full overflow-hidden rounded-t-[28px] border border-brand-border bg-white shadow-soft md:max-w-5xl md:rounded-[28px]"
        >
          <div className="sticky top-0 z-10 border-b border-brand-border bg-white/95 px-5 py-4 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="route-edit-title" className="text-2xl font-bold text-brand-text">
                  Editar rota
                </h2>
                <p id="route-edit-subtitle" className="mt-1 text-sm text-brand-muted">
                  {route.route_name} • {formatDateBR(route.route_date)}
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Fechar edição da rota"
                onClick={() => onOpenChange(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="max-h-[calc(94vh-88px)] overflow-y-auto px-5 py-5">
            <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-5">
                <SectionCard title="Resumo da rota">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Data" error={fieldErrors.routeDate}>
                      <input
                        className={`field ${fieldErrors.routeDate ? 'border-red-300 focus:border-red-400' : ''}`}
                        type="date"
                        value={routeDate}
                        onChange={(event) => setRouteDate(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeDate)}
                      />
                    </Field>
                    <Field label="Nome / identificação" error={fieldErrors.routeName}>
                      <input
                        className={`field ${fieldErrors.routeName ? 'border-red-300 focus:border-red-400' : ''}`}
                        value={routeName}
                        onChange={(event) => setRouteName(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeName)}
                      />
                    </Field>
                    <Field label="Status">
                      <select className="field" value={routeStatus} onChange={(event) => setRouteStatus(event.target.value as RouteStatus)}>
                        <option value="CONCLUIDA">Concluída</option>
                        <option value="CANCELADA">Cancelada</option>
                      </select>
                    </Field>
                    <Field label="Valor bruto (R$)" error={fieldErrors.routeGross}>
                      <input
                        className={`field ${fieldErrors.routeGross ? 'border-red-300 focus:border-red-400' : ''}`}
                        value={routeGross}
                        onChange={(event) => setRouteGross(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeGross)}
                      />
                    </Field>
                  </div>
                </SectionCard>

                <SectionCard title="Rodagem e consumo">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Km rodados" error={fieldErrors.routeKm}>
                      <input
                        className={`field ${fieldErrors.routeKm ? 'border-red-300 focus:border-red-400' : ''}`}
                        value={routeKm}
                        onChange={(event) => setRouteKm(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeKm)}
                      />
                    </Field>
                    <Field label="Consumo km/l" error={fieldErrors.routeConsumption}>
                      <input
                        className={`field ${fieldErrors.routeConsumption ? 'border-red-300 focus:border-red-400' : ''}`}
                        value={routeConsumption}
                        onChange={(event) => setRouteConsumption(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeConsumption)}
                      />
                    </Field>
                    <Field label="Valor da gasolina (R$)" error={fieldErrors.routeFuelPrice}>
                      <input
                        className={`field ${fieldErrors.routeFuelPrice ? 'border-red-300 focus:border-red-400' : ''}`}
                        value={routeFuelPrice}
                        onChange={(event) => setRouteFuelPrice(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.routeFuelPrice)}
                      />
                    </Field>
                  </div>
                </SectionCard>

                <SectionCard title="Observações">
                  <textarea
                    className="w-full rounded-xl border border-brand-border bg-white p-3 text-sm text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
                    rows={4}
                    maxLength={MAX_ROUTE_NOTES}
                    value={routeNotes}
                    onChange={(event) => handleNotesChange(event.target.value)}
                    placeholder="Opcional"
                  />
                  <div className="mt-1 flex justify-end">
                    <span className={`text-xs ${routeNotes.length >= MAX_ROUTE_NOTES ? 'text-amber-700' : 'text-brand-muted'}`}>
                      {routeNotes.length}/{MAX_ROUTE_NOTES}
                    </span>
                  </div>
                </SectionCard>
              </div>

              <aside className="xl:sticky xl:top-0 xl:h-fit">
                <SectionCard title="Pré-visualização">
                  {!hasEnoughData ? (
                    <p className="text-sm text-brand-muted">Preencha os dados para calcular a rota.</p>
                  ) : (
                    <div className="space-y-3">
                      {routeStatus === 'CANCELADA' ? (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
                          <p>Rotas canceladas consideram 40% do valor bruto.</p>
                        </div>
                      ) : null}

                      <PreviewRow label="Valor considerado" value={formatCurrency(preview.considered)} />
                      <PreviewRow label="Litros gastos" value={formatLiters(preview.liters)} />
                      <PreviewRow label="Gasto com gasolina" value={formatCurrency(preview.fuel)} />
                      <PreviewRow
                        label="Lucro líquido"
                        value={
                          <span className={preview.net > 0 ? 'text-green-700' : preview.net < 0 ? 'text-red-700' : 'text-brand-text'}>
                            {formatCurrency(preview.net)}
                          </span>
                        }
                      />
                      <PreviewRow label="Lucro por km" value={formatCurrencyPerKm(preview.profitKm)} />
                      <PreviewRow label="Custo por km" value={formatCurrencyPerKm(preview.costKm)} />
                      <PreviewRow label="Km rodados" value={formatKm(preview.km)} />
                      <PreviewRow label="Consumo" value={`${formatNumber(preview.consumption)} km/l`} />
                    </div>
                  )}
                </SectionCard>
              </aside>
            </div>
          </div>

          <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-brand-border bg-white/95 px-5 py-4 backdrop-blur sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={saving}
              className="min-h-12 rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-text transition hover:bg-brand-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-brand-border bg-brand-card p-4">
    <h3 className="mb-3 text-sm font-bold uppercase tracking-[0.04em] text-brand-text">{title}</h3>
    {children}
  </section>
);

const Field = ({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-brand-text">{label}</span>
    {children}
    {error ? <span className="mt-1.5 block text-xs font-medium text-red-700">{error}</span> : null}
  </label>
);

const PreviewRow = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span className="text-brand-muted">{label}</span>
    <strong className="text-right text-brand-text">{value}</strong>
  </div>
);
