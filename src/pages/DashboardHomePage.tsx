import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CircleDollarSign, Droplets, Gauge, LineChart as LineChartIcon, Route } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { getDashboardAnalysis, getDashboardCharts, getDashboardSummary, getMonthlyComparison, getVehicle } from '../api/dashboardApi';
import { FILTER_MESSAGES } from '../constants/feedbackMessages';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { PeriodFilter } from '../components/PeriodFilter';
import { EmptyPanel, EmptyState, SectionTitle, SkeletonCard, StatCard } from '../components/ui';
import { showApiErrorToast, showInfo } from '../lib/toast';
import type { DashboardAnalysisResponse, DashboardChartsResponse, DashboardSummaryResponse, MonthlyComparisonRow, SummaryCards } from '../types/api';
import { getUserErrorMessage } from '../utils/apiError';
import { formatCurrency, formatKm, formatNumber } from '../utils/format';
import { periodLabel } from '../utils/period';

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

export const DashboardHomePage = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [allPeriods, setAllPeriods] = useState(false);

  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [charts, setCharts] = useState<DashboardChartsResponse | null>(null);
  const [analysis, setAnalysis] = useState<DashboardAnalysisResponse | null>(null);
  const [monthlyRows, setMonthlyRows] = useState<MonthlyComparisonRow[]>([]);
  const [vehicleLabel, setVehicleLabel] = useState('Veículo não configurado');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const periodParams = useMemo(() => (allPeriods ? {} : { month, year }), [allPeriods, month, year]);
  const activeLabel = periodLabel(allPeriods ? null : month, allPeriods ? null : year);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [summaryData, chartsData, analysisData, monthlyData, vehicleData] = await Promise.all([
        getDashboardSummary(periodParams),
        getDashboardCharts(periodParams),
        getDashboardAnalysis(periodParams),
        getMonthlyComparison(),
        getVehicle(),
      ]);

      setSummary(summaryData);
      setCharts(chartsData);
      setAnalysis(analysisData);
      setMonthlyRows(monthlyData);

      if (vehicleData) {
        setVehicleLabel(`${vehicleData.name} • ${vehicleData.consumption_km_l} km/l • Gasolina R$ ${vehicleData.fuel_price}`);
      }
    } catch (err) {
      setError(getUserErrorMessage(err, 'Não foi possível carregar o dashboard.'));
      showApiErrorToast(err, { title: 'Não foi possível carregar o dashboard.' });
    } finally {
      setLoading(false);
    }
  }, [periodParams]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const cards = summary?.cards ?? emptySummary;
  const hasMultipleMonths = monthlyRows.length > 1;

  const showInitialLoading = loading && !summary;

  if (showInitialLoading) {
    return (
      <>
        <section className={`${pageCardClass} mb-4 bg-brand-navy`}>
          <div className="space-y-3">
            <div className="h-4 w-32 animate-pulse rounded bg-white/20" />
            <div className="h-12 w-44 animate-pulse rounded bg-white/25" />
            <div className="h-4 w-52 animate-pulse rounded bg-white/20" />
          </div>
        </section>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonCard key={`dashboard-skeleton-${index}`} />
          ))}
        </div>

        <AppFooter />
      </>
    );
  }

  return (
    <>
      <section className={`${pageCardClass} mb-4 bg-brand-navy text-white`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white/80">{activeLabel}</p>
            <h1 className="mt-1 text-4xl font-bold leading-tight sm:text-5xl">{formatCurrency(cards.totalNet)}</h1>
            <p className="mt-1 text-sm text-white/85 sm:text-base">Lucro líquido depois do combustível</p>
            <p className="mt-3 text-sm text-white/90">
              {formatNumber(cards.totalRoutes, 0)} rotas • {formatNumber(cards.totalKm, 0)} km • {formatCurrency(cards.averageCostPerKm)}/km
            </p>
          </div>
          <Link
            to="/nova-rota"
            className="inline-flex h-12 items-center rounded-xl bg-brand-yellow px-4 text-sm font-bold text-brand-navy transition hover:brightness-95"
          >
            + Nova rota
          </Link>
        </div>
      </section>

      <PeriodFilter
        month={month}
        year={year}
        allPeriods={allPeriods}
        onMonthChange={(value) => {
          setMonth(value);
          setAllPeriods(false);
        }}
        onYearChange={(value) => {
          setYear(value);
          setAllPeriods(false);
        }}
        onAllPeriods={() => {
          setAllPeriods(true);
          showInfo(FILTER_MESSAGES.allPeriods);
        }}
        label={periodLabel(month, year)}
      />

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total líquido" value={formatCurrency(cards.totalNet)} icon={<LineChartIcon size={16} />} highlight subtitle="Resultado principal" />
        <StatCard title="Total bruto" value={formatCurrency(cards.totalGross)} icon={<CircleDollarSign size={16} />} />
        <StatCard title="Gasto com gasolina" value={formatCurrency(cards.totalFuel)} icon={<Droplets size={16} />} />
        <StatCard title="Km rodados" value={formatKm(cards.totalKm)} icon={<Gauge size={16} />} />
        <StatCard title="Média lucro/rota" value={formatCurrency(cards.averageProfitPerRoute)} icon={<CircleDollarSign size={16} />} />
        <StatCard title="Custo médio por km" value={formatCurrency(cards.averageCostPerKm)} icon={<Route size={16} />} />
        <StatCard title="Rotas concluídas" value={String(cards.completedRoutes)} icon={<Route size={16} />} />
        <StatCard title="Rotas canceladas" value={String(cards.canceledRoutes)} icon={<AlertTriangle size={16} />} />
      </div>

      {!loading && cards.totalRoutes === 0 && (
        <section className="mt-4">
          <EmptyPanel
            title="Você ainda não cadastrou nenhuma rota."
            description="Cadastre sua primeira rota para visualizar lucro líquido, combustível e km rodados."
            action={
              <Link
                to="/nova-rota"
                className="inline-flex min-h-12 items-center rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white"
              >
                Cadastrar primeira rota
              </Link>
            }
          />
        </section>
      )}

      <section className={`${pageCardClass} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-brand-text">Meu veículo</p>
          <Link to="/configuracoes" className="text-sm font-semibold text-brand-navy underline underline-offset-2">
            Editar veículo
          </Link>
        </div>
        <p className="mt-1.5 text-sm text-brand-muted sm:text-base">{vehicleLabel}</p>
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-2">
        {!allPeriods && (
          <>
            <div className={pageCardClass}>
              <SectionTitle title="Lucro líquido por dia" subtitle="Desempenho diário no período" />
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={charts?.daily ?? []}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                  <Line dataKey="net" stroke="#1E2F7D" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className={pageCardClass}>
              <SectionTitle title="Gasto com gasolina por dia" subtitle="Custo diário de combustível" />
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={charts?.daily ?? []}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                  <Bar dataKey="fuel" fill="#FB8C00" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={`${pageCardClass} xl:col-span-2`}>
              <SectionTitle title="Bruto x líquido por rota" subtitle="Comparação por dia" />
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={charts?.brutoVsLiquido ?? []}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                  <Legend />
                  <Bar dataKey="gross" name="Bruto" fill="#F3D735" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="net" name="Líquido" fill="#1E2F7D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {allPeriods && (
          <>
            <div className={pageCardClass}>
              <SectionTitle title="Lucro líquido por mês" />
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyRows}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                  <Bar dataKey="net" fill="#1E2F7D" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={pageCardClass}>
              <SectionTitle title="Gasto com gasolina por mês" />
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyRows}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                  <Bar dataKey="fuel" fill="#FB8C00" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={pageCardClass}>
              <SectionTitle title="Km rodados por mês" />
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyRows}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                  <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                  <Tooltip formatter={(value) => formatKm(Number(value || 0))} />
                  <Bar dataKey="km" fill="#34A853" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={pageCardClass}>
              <SectionTitle title="Comparativo mensal" />
              {hasMultipleMonths ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={monthlyRows}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#D7DEEA" />
                    <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={42} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value || 0))} />
                    <Legend />
                    <Bar dataKey="gross" name="Bruto" fill="#F3D735" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="fuel" name="Gasolina" fill="#FB8C00" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="net" name="Líquido" fill="#1E2F7D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState text="Cadastre rotas em outros meses para comparar períodos." />
              )}
            </div>
          </>
        )}
      </section>

      <section className={`${pageCardClass} mt-5`}>
        <SectionTitle title="Análise da operação" subtitle="Insights do período selecionado" />
        <div className="grid gap-3 md:grid-cols-2">
          <InsightCard
            title="Melhor resultado"
            tone="success"
            text={
              analysis?.insights.bestRoute
                ? `Sua melhor rota em ${activeLabel} foi ${analysis.insights.bestRoute.routeName}, com ${formatCurrency(
                    analysis.insights.bestRoute.netAmount
                  )} líquido.`
                : `Ainda não há rota com lucro registrada em ${activeLabel}.`
            }
          />
          <InsightCard
            title="Atenção"
            tone="warning"
            text={
              analysis?.insights.worstProfitRoute
                ? `A rota ${analysis.insights.worstProfitRoute.routeName} teve o menor lucro por km: ${formatCurrency(
                    analysis.insights.worstProfitRoute.profitPerKm
                  )}/km.`
                : 'Sem rotas concluídas suficientes para apontar menor lucro por km.'
            }
          />
          <InsightCard
            title="Resumo"
            tone="info"
            text={`Você rodou ${formatNumber(analysis?.insights.kmInsight.totalKm ?? 0, 0)} km em ${activeLabel}.`}
          />
          <InsightCard
            title="Eficiência"
            tone="danger"
            text={`Você teve ${analysis?.insights.canceledRoutes ?? 0} rota(s) cancelada(s) no período.`}
          />
        </div>
      </section>

      {loading && <div className="mt-4 text-sm text-brand-muted">Carregando dados...</div>}
      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <AppFooter />
    </>
  );
};

const InsightCard = ({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
}) => {
  const toneMap = {
    success: 'border-green-200 bg-green-50',
    warning: 'border-yellow-200 bg-yellow-50',
    danger: 'border-red-200 bg-red-50',
    info: 'border-blue-200 bg-blue-50',
  } as const;

  return (
    <article className={`rounded-2xl border p-4 ${toneMap[tone]}`}>
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-brand-text">{title}</p>
      <p className="mt-1.5 text-sm text-brand-text sm:text-base">{text}</p>
    </article>
  );
};
