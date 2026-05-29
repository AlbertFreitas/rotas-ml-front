import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoute, getVehicle, type CreateRoutePayload } from '../api/dashboardApi';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { SectionTitle } from '../components/ui';
import type { RouteStatus } from '../types/api';
import { getUserErrorMessage } from '../utils/apiError';
import { formatCurrency, formatNumber, isoDate } from '../utils/format';

const toNumber = (value: string | number): number => Number(value || 0);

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
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    const loadDefaults = async () => {
      try {
        const vehicle = await getVehicle();
        if (vehicle) {
          setRouteConsumption(String(vehicle.consumption_km_l || '10'));
          setRouteFuelPrice(String(vehicle.fuel_price || '5.80'));
        }
      } catch {
        // noop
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

  const hasEnoughData = preview.gross > 0 && preview.km > 0 && toNumber(routeConsumption) > 0 && toNumber(routeFuelPrice) > 0;

  const onCreateRoute = async () => {
    setSaving(true);
    setError('');
    setInfo('');

    const payload: CreateRoutePayload = {
      routeName,
      routeDate,
      status: routeStatus,
      grossAmount: toNumber(routeGross),
      km: toNumber(routeKm),
      consumptionKmL: toNumber(routeConsumption),
      fuelPrice: toNumber(routeFuelPrice),
      notes: routeNotes || undefined,
    };

    try {
      await createRoute(payload);
      setInfo('Rota cadastrada com sucesso.');
      setTimeout(() => navigate('/rotas'), 500);
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao cadastrar rota. Tente novamente.'));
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
                <Field label="Data">
                  <input className="field" type="date" value={routeDate} onChange={(e) => setRouteDate(e.target.value)} />
                </Field>
                <Field label="Nome / identificação">
                  <input className="field" value={routeName} onChange={(e) => setRouteName(e.target.value)} placeholder="Ex: Zona Sul" />
                </Field>
                <Field label="Status">
                  <select className="field" value={routeStatus} onChange={(e) => setRouteStatus(e.target.value as RouteStatus)}>
                    <option value="CONCLUIDA">Concluída</option>
                    <option value="CANCELADA">Cancelada</option>
                  </select>
                </Field>
                <Field label="Valor bruto (R$)">
                  <input className="field" value={routeGross} onChange={(e) => setRouteGross(e.target.value)} />
                </Field>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-brand-text">Rodagem e combustível</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Km rodados">
                  <input className="field" value={routeKm} onChange={(e) => setRouteKm(e.target.value)} />
                </Field>
                <Field label="Consumo km/l">
                  <input className="field" value={routeConsumption} onChange={(e) => setRouteConsumption(e.target.value)} />
                </Field>
                <Field label="Valor da gasolina (R$)">
                  <input className="field" value={routeFuelPrice} onChange={(e) => setRouteFuelPrice(e.target.value)} />
                </Field>
              </div>
            </div>

            <div>
              <Field label="Observações (opcional)">
                <textarea
                  className="w-full rounded-xl border border-brand-border bg-white p-3 text-sm text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40"
                  rows={4}
                  value={routeNotes}
                  onChange={(e) => setRouteNotes(e.target.value)}
                />
              </Field>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onCreateRoute}
                disabled={saving}
                className="h-12 rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {saving ? 'Salvando...' : 'Salvar rota'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRouteName('');
                  setRouteGross('');
                  setRouteKm('');
                  setRouteNotes('');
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

          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          {info && <p className="mt-3 text-sm text-green-700">{info}</p>}
        </aside>
      </section>

      <AppFooter />
    </>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-brand-text">{label}</span>
    {children}
  </label>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-brand-muted">{label}</span>
    <strong className="text-brand-text">{value}</strong>
  </div>
);
