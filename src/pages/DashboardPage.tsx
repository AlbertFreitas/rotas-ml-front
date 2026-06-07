import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Car,
  CircleDollarSign,
  Download,
  Droplets,
  Gauge,
  LineChart,
  LogOut,
  Route,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  createRoute,
  deleteRoute,
  getDashboardAnalysis,
  getDashboardCharts,
  getDashboardSummary,
  getMonthlyComparison,
  getRoutes,
  getStatement,
  getVehicle,
  upsertVehicle,
  type CreateRoutePayload,
} from '../api/dashboardApi';
import { useAuth } from '../context/AuthContext';
import { SystemFooter } from '../components/SystemFooter';
import type {
  DashboardAnalysisResponse,
  DashboardChartsResponse,
  DashboardSummaryResponse,
  MonthlyComparisonRow,
  RouteRecord,
  RouteStatus,
  SummaryCards,
} from '../types/api';
import { getUserErrorMessage } from '../utils/apiError';
import { formatCurrency, formatKm, formatNumber, formatShortDate, isoDate, ptMonthLabel } from '../utils/format';

const monthOptions = [
  { value: 1, label: 'Janeiro' },
  { value: 2, label: 'Fevereiro' },
  { value: 3, label: 'Março' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Maio' },
  { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Setembro' },
  { value: 10, label: 'Outubro' },
  { value: 11, label: 'Novembro' },
  { value: 12, label: 'Dezembro' },
];

const yearOptions = [2025, 2026, 2027, 2028];

const emptySummary: SummaryCards = {
  totalGross: 0,
  totalConsidered: 0,
  totalNet: 0,
  totalFuel: 0,
  totalLiters: 0,
  totalKm: 0,
  totalRoutes: 0,
  completedRoutes: 0,
  canceledRoutes: 0,
  averageProfitPerRoute: 0,
  averageProfitPerKm: 0,
  averageCostPerKm: 0,
};

const toNumber = (value: string | number): number => Number(value || 0);
const MAX_ROUTE_NOTES = 500;

export const DashboardPage = () => {
  const { user, isDemo, logout } = useAuth();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [charts, setCharts] = useState<DashboardChartsResponse | null>(null);
  const [analysis, setAnalysis] = useState<DashboardAnalysisResponse | null>(null);
  const [monthlyComparison, setMonthlyComparison] = useState<MonthlyComparisonRow[]>([]);
  const [statement, setStatement] = useState<SummaryCards>(emptySummary);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  const [historyStartDate, setHistoryStartDate] = useState('');
  const [historyEndDate, setHistoryEndDate] = useState('');
  const [historyStatus, setHistoryStatus] = useState('TODOS');

  const [vehicleName, setVehicleName] = useState('');
  const [vehicleConsumption, setVehicleConsumption] = useState('10');
  const [vehicleFuelPrice, setVehicleFuelPrice] = useState('5.80');

  const [routeName, setRouteName] = useState('');
  const [routeDate, setRouteDate] = useState(isoDate());
  const [routeGross, setRouteGross] = useState('');
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('CONCLUIDA');
  const [routeKm, setRouteKm] = useState('');
  const [routeConsumption, setRouteConsumption] = useState('10');
  const [routeFuelPrice, setRouteFuelPrice] = useState('5.80');
  const [routeNotes, setRouteNotes] = useState('');

  const periodParams = useMemo(() => ({ month, year }), [month, year]);

  const refreshCore = useCallback(async () => {
    const [summaryData, chartsData, analysisData, monthlyData, statementData, vehicleData] = await Promise.all([
      getDashboardSummary(periodParams),
      getDashboardCharts(periodParams),
      getDashboardAnalysis(periodParams),
      getMonthlyComparison(),
      getStatement(),
      getVehicle(),
    ]);

    setSummary(summaryData);
    setCharts(chartsData);
    setAnalysis(analysisData);
    setMonthlyComparison(monthlyData);
    setStatement(statementData);

    if (vehicleData) {
      setVehicleName(vehicleData.name || '');
      setVehicleConsumption(String(vehicleData.consumption_km_l || '10'));
      setVehicleFuelPrice(String(vehicleData.fuel_price || '5.80'));
      setRouteConsumption(String(vehicleData.consumption_km_l || '10'));
      setRouteFuelPrice(String(vehicleData.fuel_price || '5.80'));
    }
  }, [periodParams]);

  const refreshRoutes = useCallback(async () => {
    const statusParam = historyStatus !== 'TODOS' ? historyStatus : undefined;
    const data = await getRoutes({
      month,
      year,
      status: statusParam,
      startDate: historyStartDate || undefined,
      endDate: historyEndDate || undefined,
    });
    setRoutes(data);
  }, [month, year, historyStartDate, historyEndDate, historyStatus]);

  const loadEverything = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      await Promise.all([refreshCore(), refreshRoutes()]);
    } catch (err) {
      setError(getUserErrorMessage(err, 'Não foi possível carregar os dados do dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [refreshCore, refreshRoutes]);

  useEffect(() => {
    void loadEverything();
  }, [loadEverything]);

  const routePreview = useMemo(() => {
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

    return {
      considered,
      liters,
      fuel,
      net,
      profitKm,
      costKm,
    };
  }, [routeGross, routeKm, routeConsumption, routeFuelPrice, routeStatus]);

  const onSaveVehicle = async () => {
    try {
      setInfo('');
      await upsertVehicle({
        name: vehicleName,
        consumptionKmL: toNumber(vehicleConsumption),
        fuelPrice: toNumber(vehicleFuelPrice),
      });

      setRouteConsumption(vehicleConsumption);
      setRouteFuelPrice(vehicleFuelPrice);
      await refreshCore();
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao salvar veículo. Tente novamente.'));
    }
  };

  const onCreateRoute = async () => {
    if (routeNotes.trim().length > MAX_ROUTE_NOTES) {
      setError('Observação muito longa. Use no máximo 500 caracteres.');
      return;
    }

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
      setInfo('');
      const createdRoute = await createRoute(payload);
      setRouteName('');
      setRouteGross('');
      setRouteKm('');
      setRouteNotes('');

      const createdDate = new Date(`${createdRoute.route_date}T00:00:00`);
      const createdMonth = createdDate.getMonth() + 1;
      const createdYear = createdDate.getFullYear();
      const periodChanged = createdMonth !== month || createdYear !== year;

      if (periodChanged) {
        setMonth(createdMonth);
        setYear(createdYear);
        setHistoryStartDate('');
        setHistoryEndDate('');
        setHistoryStatus('TODOS');
        setInfo(
          `Rota adicionada com sucesso. Período alterado automaticamente para ${ptMonthLabel(createdMonth)}/${createdYear}.`
        );
      } else {
        await Promise.all([refreshCore(), refreshRoutes()]);
      }
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao cadastrar rota. Tente novamente.'));
    }
  };

  const handleRouteNotesChange = (value: string) => {
    if (value.length > MAX_ROUTE_NOTES) {
      setError('Observação muito longa. Use no máximo 500 caracteres.');
      setRouteNotes(value.slice(0, MAX_ROUTE_NOTES));
      return;
    }

    setRouteNotes(value);
  };

  const onDeleteRoute = async (id: string) => {
    try {
      await deleteRoute(id);
      await Promise.all([refreshCore(), refreshRoutes()]);
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao excluir rota. Tente novamente.'));
    }
  };

  const onExportReport = async () => {
    if (!routes.length) {
      setError('Não há rotas para exportar no filtro atual.');
      return;
    }

    try {
      setError('');
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);

      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const generatedAt = new Date();

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('SobraRota - Relatório de Rotas', 40, 42);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Período de referência: ${periodLabel}`, 40, 64);
      doc.text(
        `Gerado em: ${generatedAt.toLocaleDateString('pt-BR')} ${generatedAt.toLocaleTimeString('pt-BR')}`,
        40,
        80
      );

      autoTable(doc, {
        startY: 96,
        head: [[
          'Data',
          'Rota',
          'Status',
          'Bruto',
          'Considerado',
          'KM',
          'Gasolina',
          'Líquido',
          'Lucro/KM',
          'Observações',
        ]],
        body: routes.map((route) => [
          formatShortDate(route.route_date),
          route.route_name,
          route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada',
          formatCurrency(toNumber(route.gross_amount)),
          formatCurrency(toNumber(route.considered_amount)),
          formatNumber(toNumber(route.km), 0),
          formatCurrency(toNumber(route.fuel_cost)),
          formatCurrency(toNumber(route.net_amount)),
          formatCurrency(toNumber(route.profit_per_km)),
          route.notes || '-',
        ]),
        theme: 'grid',
        styles: {
          font: 'helvetica',
          fontSize: 8.5,
          cellPadding: 5,
          textColor: [16, 32, 66],
        },
        headStyles: {
          fillColor: [30, 47, 125],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9,
        },
        alternateRowStyles: {
          fillColor: [247, 249, 252],
        },
        margin: { left: 30, right: 30 },
      });

      const monthSlug = ptMonthLabel(month)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      doc.save(`sobrarota-relatorio-${monthSlug}-${year}.pdf`);
    } catch {
      setError('Falha ao gerar PDF do relatório.');
    }
  };

  const cards = summary?.cards ?? emptySummary;
  const quick = summary?.quick;

  const periodLabel = `${ptMonthLabel(month)}/${year}`;
  const isCompact = density === 'compact';

  return (
    <div className={isCompact ? 'compact-ui' : ''}>
      <header className="bg-brand-navy py-3 text-white shadow-soft sm:py-4">
        <div className="page-shell flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-yellow text-brand-navy sm:h-12 sm:w-12 sm:rounded-2xl">
              <Truck size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold leading-tight sm:text-4xl">SobraRota</h1>
              <p className="text-sm text-white/80 sm:text-lg">Gestão financeira para entregadores</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {isDemo && (
              <span className="hidden rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-yellow sm:inline-flex">
                ● Modo demonstração
              </span>
            )}
            <span className="hidden text-sm text-white/80 md:block">{user?.name}</span>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-lg border border-white/30 px-2.5 py-2 text-white transition hover:bg-white/10 sm:rounded-xl sm:px-3"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="page-shell pt-4 sm:pt-6">
        <section className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <div>
            <h2 className="text-3xl font-bold leading-tight text-brand-text sm:text-4xl lg:text-6xl">
              Resumo de {ptMonthLabel(month)} de {year}
            </h2>
            <p className="text-lg text-brand-muted sm:text-2xl">Visão consolidada dos seus números financeiros.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-navy px-4 py-2 text-sm font-semibold text-white sm:text-lg">
              ● Período atual: {periodLabel}
            </span>
            <div className="inline-flex rounded-full border border-brand-border bg-white p-1">
              <button
                type="button"
                onClick={() => setDensity('comfortable')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition sm:text-sm ${
                  density === 'comfortable' ? 'bg-brand-navy text-white' : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                Confortável
              </button>
              <button
                type="button"
                onClick={() => setDensity('compact')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition sm:text-sm ${
                  density === 'compact' ? 'bg-brand-navy text-white' : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                Compacto
              </button>
            </div>
          </div>
        </section>

        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
        {info && <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-700">{info}</div>}

        <section className="glass-card mb-4 p-4 sm:p-6">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-[130px_1fr_1fr_1.1fr_auto] md:items-end">
            <div className="flex items-center gap-2 text-2xl font-semibold text-brand-navy sm:text-3xl">
              <CalendarDays size={20} /> Período
            </div>
            <div>
              <label className="field-label">Mês</label>
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="field">
                {monthOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Ano</label>
              <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="field">
                {yearOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                setHistoryStartDate('');
                setHistoryEndDate('');
                setHistoryStatus('TODOS');
                void loadEverything();
              }}
              className="field flex items-center justify-center gap-2 font-semibold"
            >
              <Route size={16} /> Todos os períodos
            </button>
            <div className="rounded-full bg-brand-page px-4 py-2 text-xs font-semibold text-brand-navy sm:text-sm">
              ● Período atual: {periodLabel}
            </div>
          </div>
        </section>

        <section className="mb-4 grid gap-3 lg:grid-cols-4">
          <MetricCard title="TOTAL BRUTO" value={formatCurrency(cards.totalGross)} icon={<CircleDollarSign size={16} />} />
          <MetricCard title="TOTAL LÍQUIDO" value={formatCurrency(cards.totalNet)} subtitle="Após combustível" icon={<LineChart size={16} />} positive />
          <MetricCard title="GASTO COM GASOLINA" value={formatCurrency(cards.totalFuel)} icon={<Droplets size={16} />} accent="orange" />
          <MetricCard title="KM RODADOS" value={formatKm(cards.totalKm)} icon={<Gauge size={16} />} />
          <MetricCard title="MÉDIA DE LUCRO POR ROTA" value={formatCurrency(cards.averageProfitPerRoute)} icon={<CircleDollarSign size={16} />} accent="yellow" />
          <MetricCard title="CUSTO MÉDIO POR KM" value={formatCurrency(cards.averageCostPerKm)} icon={<Route size={16} />} accent="orange" />
          <MetricCard title="ROTAS CONCLUÍDAS" value={String(cards.completedRoutes)} icon={<Route size={16} />} positive />
          <MetricCard title="ROTAS CANCELADAS" value={String(cards.canceledRoutes)} icon={<AlertTriangle size={16} />} accent="red" />
        </section>

        <section className="mb-7 grid gap-3 lg:grid-cols-3">
          <QuickCard title="Hoje" data={quick?.today ?? emptySummary} />
          <QuickCard title="Esta semana" data={quick?.week ?? emptySummary} />
          <QuickCard title="Este mês" data={quick?.month ?? emptySummary} />
        </section>

        <section className="mb-6 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
          <div className="glass-card p-4 sm:p-6">
            <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Cadastrar nova rota</h3>
            <p className="text-sm text-brand-muted sm:text-lg">Os cálculos são feitos automaticamente conforme você digita.</p>

            <div className="mt-5 grid gap-3 sm:gap-4 md:grid-cols-2">
              <Field label="Data">
                <input className="field" type="date" value={routeDate} onChange={(e) => setRouteDate(e.target.value)} />
              </Field>
              <Field label="Nome / identificação">
                <input className="field" placeholder="Ex: Rota Zona Sul" value={routeName} onChange={(e) => setRouteName(e.target.value)} />
              </Field>
              <Field label="Valor bruto (R$)">
                <input className="field" placeholder="230,00" value={routeGross} onChange={(e) => setRouteGross(e.target.value)} />
              </Field>
              <Field label="Status">
                <select className="field" value={routeStatus} onChange={(e) => setRouteStatus(e.target.value as RouteStatus)}>
                  <option value="CONCLUIDA">Concluída</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
              </Field>
              <Field label="Km rodados">
                <input className="field" value={routeKm} onChange={(e) => setRouteKm(e.target.value)} />
              </Field>
              <Field label="Consumo (km/l)">
                <input className="field" value={routeConsumption} onChange={(e) => setRouteConsumption(e.target.value)} />
              </Field>
              <Field label="Valor do litro (R$)">
                <input className="field" value={routeFuelPrice} onChange={(e) => setRouteFuelPrice(e.target.value)} />
              </Field>
              <Field label="Observações">
                <textarea
                  className="w-full rounded-2xl border border-brand-border bg-white p-4 text-[17px] text-brand-text outline-none focus:border-brand-navy"
                  rows={3}
                  maxLength={MAX_ROUTE_NOTES}
                  placeholder="Opcional"
                  value={routeNotes}
                  onChange={(e) => handleRouteNotesChange(e.target.value)}
                />
                <div className="mt-1 flex justify-end">
                  <span className={`text-xs ${routeNotes.length >= MAX_ROUTE_NOTES ? 'text-amber-700' : 'text-brand-muted'}`}>
                    {routeNotes.length}/{MAX_ROUTE_NOTES}
                  </span>
                </div>
              </Field>
            </div>

            <div className="glass-card mt-5 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-lg font-semibold text-brand-text sm:text-2xl">Pré-visualização</h4>
                <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 sm:text-sm">↗ Rota lucrativa</span>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <PreviewItem title="Valor considerado" value={formatCurrency(routePreview.considered)} />
                <PreviewItem title="Litros gastos" value={`${formatNumber(routePreview.liters)} L`} />
                <PreviewItem title="Gasto com gasolina" value={formatCurrency(routePreview.fuel)} />
                <PreviewItem title="Lucro líquido" value={formatCurrency(routePreview.net)} positive />
                <PreviewItem title="Lucro por km" value={formatCurrency(routePreview.profitKm)} />
                <PreviewItem title="Custo por km" value={formatCurrency(routePreview.costKm)} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onCreateRoute}
                className="rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base"
              >
                + Adicionar rota
              </button>
              <button
                type="button"
                onClick={() => {
                  setRouteName('');
                  setRouteGross('');
                  setRouteKm('');
                  setRouteNotes('');
                  setRouteStatus('CONCLUIDA');
                }}
                className="rounded-xl border border-brand-border bg-white px-5 py-2.5 text-sm font-semibold text-brand-text sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base"
              >
                Limpar formulário
              </button>
            </div>
          </div>

          <div className="glass-card h-fit p-4 sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <div className="rounded-xl bg-brand-page p-2.5 text-brand-navy sm:rounded-2xl sm:p-3">
                <Car size={20} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Meu veículo</h3>
                <p className="text-sm text-brand-muted sm:text-lg">Valores padrão usados nas novas rotas.</p>
              </div>
            </div>

            <Field label="Nome do carro">
              <input className="field" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} />
            </Field>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Field label="Consumo (km/l)">
                <input className="field" value={vehicleConsumption} onChange={(e) => setVehicleConsumption(e.target.value)} />
              </Field>
              <Field label="Valor da gasolina (R$/l)">
                <input className="field" value={vehicleFuelPrice} onChange={(e) => setVehicleFuelPrice(e.target.value)} />
              </Field>
            </div>

            <button
              type="button"
              onClick={onSaveVehicle}
              className="mt-5 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base"
            >
              Salvar configuração
            </button>
          </div>
        </section>

        <section className="mb-6 grid gap-4 xl:grid-cols-2">
          <ChartCard title="Lucro líquido por dia" subtitle="Quanto sobrou após combustível">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={charts?.daily ?? []}>
                <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                <Line type="monotone" dataKey="net" stroke="#1E2F7D" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Gastos com gasolina por dia" subtitle="Custo de combustível">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={charts?.daily ?? []}>
                <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                <Bar dataKey="fuel" fill="#FB8C00" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        <section className="glass-card mb-6 p-5">
          <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Bruto vs Líquido</h3>
          <p className="mb-3 text-sm text-brand-muted sm:mb-4 sm:text-lg">Comparação por dia</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts?.brutoVsLiquido ?? []}>
              <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
              <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
              <Legend />
              <Bar dataKey="gross" name="Bruto (considerado)" fill="#F3D735" radius={[6, 6, 0, 0]} />
              <Bar dataKey="net" name="Líquido" fill="#1E2F7D" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="glass-card mb-6 p-5">
          <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Comparativo mensal</h3>
          <p className="mb-3 text-sm text-brand-muted sm:mb-4 sm:text-lg">Compare facilmente qual mês foi mais lucrativo.</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyComparison}>
              <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
              <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
              <Legend />
              <Bar dataKey="net" name="Líquido" fill="#1E2F7D" radius={[6, 6, 0, 0]} />
              <Bar dataKey="fuel" name="Gasolina" fill="#FB8C00" radius={[6, 6, 0, 0]} />
              <Bar dataKey="gross" name="Bruto" fill="#F3D735" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-4 hidden overflow-auto md:block">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-brand-border text-brand-muted">
                  <th className="py-3">MÊS</th>
                  <th>BRUTO</th>
                  <th>GASOLINA</th>
                  <th>LÍQUIDO</th>
                  <th>KM</th>
                  <th>ROTAS</th>
                </tr>
              </thead>
              <tbody>
                {monthlyComparison.map((row) => (
                  <tr key={row.month} className="border-b border-brand-border/70 text-brand-text">
                    <td className="py-3 font-semibold">{row.month}</td>
                    <td>{formatCurrency(row.gross)}</td>
                    <td className="text-brand-orange">{formatCurrency(row.fuel)}</td>
                    <td className="text-brand-green">{formatCurrency(row.net)}</td>
                    <td>{formatKm(row.km)}</td>
                    <td>{row.routes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-2 md:hidden">
            {monthlyComparison.map((row) => (
              <div key={row.month} className="rounded-xl border border-brand-border bg-white p-3">
                <p className="text-sm font-semibold text-brand-text">{row.month}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-brand-muted">
                  <span>Bruto: <strong className="text-brand-text">{formatCurrency(row.gross)}</strong></span>
                  <span>Gasolina: <strong className="text-brand-orange">{formatCurrency(row.fuel)}</strong></span>
                  <span>Líquido: <strong className="text-brand-green">{formatCurrency(row.net)}</strong></span>
                  <span>KM/Rotas: <strong className="text-brand-text">{formatKm(row.km)} · {row.routes}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card mb-6 p-5">
          <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Análise da sua operação</h3>
          <p className="mb-3 text-sm text-brand-muted sm:mb-4 sm:text-lg">Recomendações automáticas baseadas no período selecionado.</p>

          <div className="grid gap-3 lg:grid-cols-2">
            <Insight
              icon={<LineChart size={18} className="text-brand-green" />}
              text={
                analysis?.insights.bestRoute
                  ? `Sua melhor rota em ${periodLabel} foi "${analysis.insights.bestRoute.routeName}" (${formatShortDate(
                      analysis.insights.bestRoute.date
                    )}) com lucro líquido de ${formatCurrency(analysis.insights.bestRoute.netAmount)}.`
                  : `Ainda não há rota com lucro registrada em ${periodLabel}.`
              }
            />
            <Insight
              icon={<Gauge size={18} className="text-brand-navy" />}
              text={`Em ${periodLabel} você rodou ${formatNumber(
                analysis?.insights.kmInsight.totalKm ?? 0,
                0
              )} km com custo médio de ${formatCurrency(analysis?.insights.kmInsight.averageCostPerKm ?? 0)}/km.`}
            />
            <Insight
              icon={<AlertTriangle size={18} className="text-brand-red" />}
              text={`Você teve ${analysis?.insights.canceledRoutes ?? 0} rota(s) cancelada(s) em ${periodLabel}. Cada uma gerou apenas 40% do valor bruto.`}
            />
            <Insight
              icon={<Route size={18} className="text-brand-yellow" />}
              text={
                analysis?.insights.worstProfitRoute
                  ? `Atenção à rota "${analysis.insights.worstProfitRoute.routeName}": menor lucro por km (${formatCurrency(
                      analysis.insights.worstProfitRoute.profitPerKm
                    )}). Avalie se compensa repetir.`
                  : `Sem rotas concluídas no período para análise de menor lucro por km.`
              }
            />
          </div>
        </section>

        <section className="glass-card mb-6 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Histórico de rotas</h3>
              <p className="text-sm text-brand-muted sm:text-lg">{routes.length} rota(s) listada(s)</p>
            </div>
            <button
              type="button"
              onClick={onExportReport}
              className="rounded-xl border border-brand-border bg-white px-3 py-2 text-sm font-semibold text-brand-text sm:rounded-2xl sm:px-4"
            >
              <span className="inline-flex items-center gap-2">
                <Download size={16} /> Exportar relatório
              </span>
            </button>
          </div>

          <div className="mb-4 grid gap-3 rounded-3xl border border-brand-border bg-brand-page p-4 md:grid-cols-3">
            <Field label="De">
              <input
                className="field"
                type="date"
                value={historyStartDate}
                onChange={(e) => setHistoryStartDate(e.target.value)}
              />
            </Field>
            <Field label="Até">
              <input
                className="field"
                type="date"
                value={historyEndDate}
                onChange={(e) => setHistoryEndDate(e.target.value)}
              />
            </Field>
            <Field label="Status">
              <select className="field" value={historyStatus} onChange={(e) => setHistoryStatus(e.target.value)}>
                <option value="TODOS">Todos</option>
                <option value="CONCLUIDA">Concluída</option>
                <option value="CANCELADA">Cancelada</option>
              </select>
            </Field>
          </div>

          <div className="mb-4">
            <button
              type="button"
              onClick={() => void refreshRoutes()}
              className="rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white sm:text-sm"
            >
              Aplicar filtros
            </button>
          </div>

          <div className="hidden overflow-auto md:block">
            <table className="w-full min-w-[1120px] text-left">
              <thead>
                <tr className="border-b border-brand-border text-brand-muted">
                  <th className="py-3">DATA</th>
                  <th>ROTA</th>
                  <th>STATUS</th>
                  <th>BRUTO</th>
                  <th>CONSIDERADO</th>
                  <th>KM</th>
                  <th>GASOLINA</th>
                  <th>LÍQUIDO</th>
                  <th>LUCRO/KM</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <tr key={route.id} className="border-b border-brand-border/70 text-brand-text">
                    <td className="py-3">{formatShortDate(route.route_date)}</td>
                    <td className="font-semibold">{route.route_name}</td>
                    <td>
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-semibold ${
                          route.status === 'CONCLUIDA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}
                      </span>
                    </td>
                    <td>{formatCurrency(toNumber(route.gross_amount))}</td>
                    <td>{formatCurrency(toNumber(route.considered_amount))}</td>
                    <td>{formatNumber(toNumber(route.km), 0)}</td>
                    <td className="text-brand-orange">{formatCurrency(toNumber(route.fuel_cost))}</td>
                    <td className="text-brand-green">{formatCurrency(toNumber(route.net_amount))}</td>
                    <td>{formatCurrency(toNumber(route.profit_per_km))}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => void onDeleteRoute(route.id)}
                        className="rounded-xl p-2 text-brand-muted transition hover:bg-red-50 hover:text-brand-red"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2 md:hidden">
            {routes.map((route) => (
              <div key={route.id} className="rounded-xl border border-brand-border bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-brand-text">{route.route_name}</p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      route.status === 'CONCLUIDA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}
                  </span>
                </div>
                <p className="mb-2 text-xs text-brand-muted">{formatShortDate(route.route_date)}</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <span>Bruto: <strong>{formatCurrency(toNumber(route.gross_amount))}</strong></span>
                  <span>Considerado: <strong>{formatCurrency(toNumber(route.considered_amount))}</strong></span>
                  <span>KM: <strong>{formatNumber(toNumber(route.km), 0)}</strong></span>
                  <span>Gasolina: <strong className="text-brand-orange">{formatCurrency(toNumber(route.fuel_cost))}</strong></span>
                  <span>Líquido: <strong className="text-brand-green">{formatCurrency(toNumber(route.net_amount))}</strong></span>
                  <span>Lucro/KM: <strong>{formatCurrency(toNumber(route.profit_per_km))}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteRoute(route.id)}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg border border-red-100 px-2.5 py-1.5 text-xs text-brand-red"
                >
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card mb-8 p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold text-brand-text sm:text-3xl">Extrato geral</h3>
              <p className="text-sm text-brand-muted sm:text-lg">Visão consolidada de todo o seu histórico financeiro.</p>
            </div>
            <span className="rounded-full bg-brand-page px-3 py-1.5 text-xs font-semibold text-brand-navy sm:px-4 sm:py-2 sm:text-sm">
              {formatNumber(statement.totalRoutes, 0)} rota(s) no total
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Total bruto acumulado" value={formatCurrency(statement.totalGross)} icon={<CircleDollarSign size={16} />} compact />
            <MetricCard title="Total considerado" value={formatCurrency(statement.totalConsidered)} icon={<CircleDollarSign size={16} />} compact />
            <MetricCard title="Total líquido acumulado" value={formatCurrency(statement.totalNet)} icon={<LineChart size={16} />} positive compact />
            <MetricCard title="Gasto com gasolina" value={formatCurrency(statement.totalFuel)} icon={<Droplets size={16} />} compact />
            <MetricCard title="Km rodados" value={formatKm(statement.totalKm)} icon={<Gauge size={16} />} compact />
            <MetricCard title="Litros consumidos" value={`${formatNumber(statement.totalLiters)} L`} icon={<Droplets size={16} />} compact />
            <MetricCard title="Total de rotas" value={formatNumber(statement.totalRoutes, 0)} icon={<Route size={16} />} compact />
            <MetricCard title="Rotas concluídas" value={formatNumber(statement.completedRoutes, 0)} icon={<Route size={16} />} compact />
            <MetricCard title="Rotas canceladas" value={formatNumber(statement.canceledRoutes, 0)} icon={<AlertTriangle size={16} />} compact />
            <MetricCard title="Média de lucro por rota" value={formatCurrency(statement.averageProfitPerRoute)} icon={<CircleDollarSign size={16} />} compact />
            <MetricCard title="Lucro médio por km" value={formatCurrency(statement.averageProfitPerKm)} icon={<LineChart size={16} />} compact />
            <MetricCard title="Custo médio por km" value={formatCurrency(statement.averageCostPerKm)} icon={<Gauge size={16} />} compact />
          </div>
        </section>

        <SystemFooter className="mb-2" />
      </main>

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25">
          <div className="glass-card px-6 py-4 text-lg font-semibold text-brand-text">Atualizando painel...</div>
        </div>
      )}
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <label className="field-label">{label}</label>
    {children}
  </div>
);

const PreviewItem = ({
  title,
  value,
  positive,
}: {
  title: string;
  value: string;
  positive?: boolean;
}) => (
  <div>
    <p className="text-xs text-brand-muted sm:text-sm">{title}</p>
    <p className={`text-xl font-bold sm:text-3xl ${positive ? 'text-brand-green' : 'text-brand-text'}`}>{value}</p>
  </div>
);

const QuickCard = ({ title, data }: { title: string; data: SummaryCards }) => (
  <div className="glass-card quick-card p-3.5 sm:p-4">
    <div className="mb-2 flex items-center justify-between">
      <h4 className="quick-title text-base font-semibold text-brand-text sm:text-lg">{title}</h4>
      <CalendarDays className="text-brand-navy" size={16} />
    </div>
    <p className="quick-value text-2xl font-bold text-brand-text sm:text-3xl">{formatCurrency(data.totalNet)}</p>
    <p className="quick-subtitle mt-1.5 text-xs text-brand-muted sm:mt-2 sm:text-base">
      {formatNumber(data.totalRoutes, 0)} rota(s) · {formatNumber(data.totalKm, 0)} km · Bruto {formatCurrency(data.totalGross)}
    </p>
  </div>
);

const ChartCard = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) => (
  <div className="glass-card chart-card p-4 sm:p-5">
    <h3 className="chart-title text-2xl font-bold text-brand-text sm:text-3xl">{title}</h3>
    <p className="chart-subtitle mb-3 text-sm text-brand-muted sm:mb-4 sm:text-lg">{subtitle}</p>
    {children}
  </div>
);

const Insight = ({ icon, text }: { icon: ReactNode; text: string }) => (
  <div className="rounded-xl border border-brand-border bg-brand-page p-3 sm:rounded-2xl sm:p-4">
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-white p-2 sm:rounded-xl sm:p-3">{icon}</div>
      <p className="text-sm font-medium text-brand-text sm:text-lg">{text}</p>
    </div>
  </div>
);

const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  positive,
  accent,
  compact,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  positive?: boolean;
  accent?: 'yellow' | 'orange' | 'red';
  compact?: boolean;
}) => {
  const colorClass =
    accent === 'yellow'
      ? 'bg-yellow-100 text-yellow-700'
      : accent === 'orange'
      ? 'bg-orange-100 text-orange-600'
      : accent === 'red'
      ? 'bg-red-100 text-red-600'
      : positive
      ? 'bg-green-100 text-green-700'
      : 'bg-indigo-100 text-brand-navy';

  return (
    <div className="glass-card metric-card p-3.5 sm:p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h4
          className={`metric-title ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} font-semibold uppercase tracking-[0.02em] leading-tight text-brand-muted`}
        >
          {title}
        </h4>
        <div className={`rounded-lg p-1.5 sm:rounded-xl sm:p-2 ${colorClass}`}>{icon}</div>
      </div>
      <p
        className={`metric-value ${compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl'} font-bold leading-tight ${
          positive ? 'text-brand-green' : 'text-brand-text'
        }`}
      >
        {value}
      </p>
      {subtitle && <p className="metric-subtitle mt-1 text-xs text-brand-muted sm:text-sm">{subtitle}</p>}
    </div>
  );
};
