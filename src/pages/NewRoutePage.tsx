import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createRoute, getVehicle, type CreateRoutePayload } from '../api/dashboardApi';
import { ROUTE_MESSAGES } from '../constants/feedbackMessages';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { SectionTitle } from '../components/ui';
import type { RouteStatus } from '../types/api';
import { dismissToast, showApiErrorToast, showInfo, showLoading, showSuccess, showWarning } from '../lib/toast';
import { formatCurrency, formatNumber, isoDate } from '../utils/format';

const MAX_ROUTE_NOTES = 500;

const toNumber = (value: string | number): number =>
  Number(String(value ?? '').replace(',', '.')) || 0;

type FieldErrors = Partial<
  Record<'routeName' | 'routeDate' | 'routeGross' | 'routeKm' | 'routeConsumption' | 'routeFuelPrice', string>
>;

export const NewRoutePage = () => {
  const navigate = useNavigate();

  const [routeName, setRouteName] = useState('');
  const [routeDate, setRouteDate] = useState(isoDate());
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('CONCLUIDA');
  const [routeGross, setRouteGross] = useState('');
  const [routeKm, setRouteKm] = useState('');
  const [routeConsumption, setRouteConsumption] = useState('10');
  const [routeFuelPrice, setRouteFuelPrice] = useState('5.80');
  const [routeNotes, setRouteNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const loadDefaults = async () => {
      try {
        const vehicle = await getVehicle();
        if (vehicle) {
          setRouteConsumption(String(vehicle.consumption_km_l || '10'));
          setRouteFuelPrice(String(vehicle.fuel_price || '5.80'));
        }
      } catch {
        // Falha silenciosa para não bloquear o fluxo principal.
      }
    };

    void loadDefaults();
  }, []);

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

    return { gross, km, considered, liters, fuel, net, profitKm, costKm };
  }, [routeGross, routeKm, routeConsumption, routeFuelPrice, routeStatus]);

  const hasEnoughData =
    preview.gross > 0 &&
    preview.km > 0 &&
    toNumber(routeConsumption) > 0 &&
    toNumber(routeFuelPrice) > 0;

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

    if (!routeGross.trim() || !routeKm.trim() || !routeConsumption.trim() || !routeFuelPrice.trim()) {
      nextErrors.routeGross = nextErrors.routeGross ?? 'Campo obrigatório.';
      nextErrors.routeKm = nextErrors.routeKm ?? 'Campo obrigatório.';
      nextErrors.routeConsumption = nextErrors.routeConsumption ?? 'Campo obrigatório.';
      nextErrors.routeFuelPrice = nextErrors.routeFuelPrice ?? 'Campo obrigatório.';
      setFieldErrors(nextErrors);
      showWarning(ROUTE_MESSAGES.fieldRequired);
      return false;
    }

    if (toNumber(routeGross) <= 0) {
      nextErrors.routeGross = 'O valor precisa ser maior que zero.';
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

    setFieldErrors(nextErrors);
    return true;
  };

  const handleNotesChange = (value: string) => {
    if (value.length > MAX_ROUTE_NOTES) {
      showWarning(ROUTE_MESSAGES.notesTooLong);
      setRouteNotes(value.slice(0, MAX_ROUTE_NOTES));
      return;
    }

    setRouteNotes(value);
  };

  const onCreateRoute = async () => {
    if (!validate()) return;

    setSaving(true);
    const loadingToastId = showLoading(ROUTE_MESSAGES.createLoading);

    const payload: CreateRoutePayload = {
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
      await createRoute(payload);
      dismissToast(loadingToastId);
      showSuccess(ROUTE_MESSAGES.createSuccess);
      if (routeStatus === 'CANCELADA') {
        showInfo(ROUTE_MESSAGES.canceledSaved);
      }
      setTimeout(() => navigate('/rotas'), 500);
    } catch (err) {
      dismissToast(loadingToastId);
      showApiErrorToast(err, ROUTE_MESSAGES.createError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="mb-4 flex items-center justify-between gap-3">
        <SectionTitle title="Nova rota" subtitle="Cadastre a rota e veja a prévia do resultado em tempo real." />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className={pageCardClass}>
          <div className="grid gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold text-brand-text">Dados da rota</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Data" error={fieldErrors.routeDate}>
                  <input
                    className={`field ${fieldErrors.routeDate ? 'border-red-300 focus:border-red-400' : ''}`}
                    type="date"
                    value={routeDate}
                    onChange={(e) => setRouteDate(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.routeDate)}
                  />
                </Field>
                <Field label="Nome / identificação" error={fieldErrors.routeName}>
                  <input
                    className={`field ${fieldErrors.routeName ? 'border-red-300 focus:border-red-400' : ''}`}
                    value={routeName}
                    onChange={(e) => setRouteName(e.target.value)}
                    placeholder="Ex: Zona Sul"
                    aria-invalid={Boolean(fieldErrors.routeName)}
                  />
                </Field>
                <Field label="Status">
                  <select className="field" value={routeStatus} onChange={(e) => setRouteStatus(e.target.value as RouteStatus)}>
                    <option value="CONCLUIDA">Concluída</option>
                    <option value="CANCELADA">Cancelada</option>
                  </select>
                </Field>
                <Field label="Valor bruto (R$)" error={fieldErrors.routeGross}>
                  <input
                    className={`field ${fieldErrors.routeGross ? 'border-red-300 focus:border-red-400' : ''}`}
                    value={routeGross}
                    onChange={(e) => setRouteGross(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.routeGross)}
                  />
                </Field>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-brand-text">Rodagem e combustível</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Km rodados" error={fieldErrors.routeKm}>
                  <input
                    className={`field ${fieldErrors.routeKm ? 'border-red-300 focus:border-red-400' : ''}`}
                    value={routeKm}
                    onChange={(e) => setRouteKm(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.routeKm)}
                  />
                </Field>
                <Field label="Consumo km/l" error={fieldErrors.routeConsumption}>
                  <input
                    className={`field ${fieldErrors.routeConsumption ? 'border-red-300 focus:border-red-400' : ''}`}
                    value={routeConsumption}
                    onChange={(e) => setRouteConsumption(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.routeConsumption)}
                  />
                </Field>
                <Field label="Valor da gasolina (R$)" error={fieldErrors.routeFuelPrice}>
                  <input
                    className={`field ${fieldErrors.routeFuelPrice ? 'border-red-300 focus:border-red-400' : ''}`}
                    value={routeFuelPrice}
                    onChange={(e) => setRouteFuelPrice(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.routeFuelPrice)}
                  />
                </Field>
              </div>
            </div>

            <div>
              <Field label="Observações (opcional)">
                <textarea
                  className="w-full rounded-xl border border-brand-border bg-white p-3 text-sm text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
                  rows={4}
                  maxLength={MAX_ROUTE_NOTES}
                  value={routeNotes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                />
                <div className="mt-1 flex justify-end">
                  <span className={`text-xs ${routeNotes.length >= MAX_ROUTE_NOTES ? 'text-amber-700' : 'text-brand-muted'}`}>
                    {routeNotes.length}/{MAX_ROUTE_NOTES}
                  </span>
                </div>
              </Field>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onCreateRoute}
                disabled={saving}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                {saving ? 'Salvando rota...' : 'Salvar rota'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRouteName('');
                  setRouteGross('');
                  setRouteKm('');
                  setRouteNotes('');
                  setFieldErrors({});
                }}
                className="h-12 rounded-xl border border-brand-border bg-white px-5 text-sm font-semibold text-brand-text"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>

        <aside className={`${pageCardClass} h-fit xl:sticky xl:top-24`}>
          <h3 className="text-lg font-bold text-brand-text">Pré-visualização</h3>

          {!hasEnoughData ? (
            <p className="mt-3 text-sm text-brand-muted">Preencha os dados para calcular a rota.</p>
          ) : (
            <>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    preview.net > 0
                      ? 'bg-green-100 text-green-700'
                      : preview.net < 0
                      ? 'bg-red-100 text-red-700'
                      : 'bg-brand-page text-brand-muted'
                  }`}
                >
                  {preview.net > 0 ? 'Rota lucrativa' : preview.net < 0 ? 'Rota com prejuízo' : 'Rota em análise'}
                </span>
              </div>

              <p className="mt-4 text-sm text-brand-muted">Você deve ficar com</p>
              <p className="text-3xl font-bold text-brand-text">{formatCurrency(preview.net)} líquido</p>

              <div className="mt-4 grid gap-2 text-sm">
                <Row label="Valor considerado" value={formatCurrency(preview.considered)} />
                <Row label="Litros gastos" value={`${formatNumber(preview.liters)} L`} />
                <Row label="Gasto com gasolina" value={formatCurrency(preview.fuel)} />
                <Row label="Lucro líquido" value={formatCurrency(preview.net)} />
                <Row label="Lucro por km" value={formatCurrency(preview.profitKm)} />
                <Row label="Custo por km" value={formatCurrency(preview.costKm)} />
              </div>
            </>
          )}
        </aside>
      </section>

      <AppFooter />
    </>
  );
};

const Field = ({ label, children, error }: { label: string; children: ReactNode; error?: string }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-brand-text">{label}</span>
    {children}
    {error && <span className="mt-1.5 block text-xs font-medium text-red-700">{error}</span>}
  </label>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-brand-muted">{label}</span>
    <strong className="text-brand-text">{value}</strong>
  </div>
);
