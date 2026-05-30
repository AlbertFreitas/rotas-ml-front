import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { getDashboardSummary, getRoutes } from '../api/dashboardApi';
import type { FeedbackMessage } from '../constants/feedbackMessages';
import { FILTER_MESSAGES, REPORT_MESSAGES } from '../constants/feedbackMessages';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { PeriodFilter } from '../components/PeriodFilter';
import { EmptyPanel, SectionTitle, SkeletonCard, StatCard } from '../components/ui';
import { dismissToast, showApiErrorToast, showInfo, showLoading, showSuccess, showWarning } from '../lib/toast';
import type { RouteRecord, SummaryCards } from '../types/api';
import {
  buildMonthlyComparisonFromRoutes,
  buildPeriodContext,
  exportToCSV,
  exportToExcel,
  exportToPDF,
  type MonthlyExportRow,
} from '../utils/exportReports';
import { formatCurrency, formatKm, formatNumber } from '../utils/format';
import { periodLabel } from '../utils/period';

type ExportKind = 'csv' | 'pdf' | 'excel';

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

export const ReportsPage = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [allPeriods, setAllPeriods] = useState(true);
  const [status, setStatus] = useState('TODOS');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filtersError, setFiltersError] = useState('');

  const [summary, setSummary] = useState<SummaryCards>(emptySummary);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<MonthlyExportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<ExportKind | null>(null);
  const [error, setError] = useState('');

  const reportParams = useMemo(() => {
    const params: {
      month?: number;
      year?: number;
      status?: string;
      startDate?: string;
      endDate?: string;
    } = {};

    if (!allPeriods) {
      params.month = month;
      params.year = year;
    }

    if (status !== 'TODOS') {
      params.status = status;
    }

    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }

    return params;
  }, [allPeriods, month, year, status, startDate, endDate]);

  const loadData = useCallback(
    async (options?: { silent?: boolean }) => {
      setLoading(true);
      setError('');

      try {
        const [summaryData, routesData] = await Promise.all([getDashboardSummary(reportParams), getRoutes(reportParams)]);

        setSummary(summaryData.cards);
        setRoutes(routesData);
        setMonthlyRows(buildMonthlyComparisonFromRoutes(routesData));
      } catch (err) {
        setError('Não foi possível carregar os relatórios.');
        if (!options?.silent) {
          showApiErrorToast(err, { title: 'Não foi possível carregar os relatórios.' });
        }
      } finally {
        setLoading(false);
      }
    },
    [reportParams]
  );

  useEffect(() => {
    void loadData({ silent: true });
  }, [loadData]);

  const onExport = async (kind: ExportKind) => {
    setError('');

    if (!routes.length) {
      showWarning(REPORT_MESSAGES.emptyExport);
      return;
    }

    const context = buildPeriodContext({ month, year, allPeriods });
    const payload = {
      routes,
      summary,
      monthlyComparison: monthlyRows,
      context,
    };

    let loadingMessage: FeedbackMessage = REPORT_MESSAGES.csvLoading;
    let successMessage: FeedbackMessage = REPORT_MESSAGES.csvSuccess;
    let errorMessage: FeedbackMessage = REPORT_MESSAGES.csvError;

    if (kind === 'pdf') {
      loadingMessage = REPORT_MESSAGES.pdfLoading;
      successMessage = REPORT_MESSAGES.pdfSuccess;
      errorMessage = REPORT_MESSAGES.pdfError;
    } else if (kind === 'excel') {
      loadingMessage = REPORT_MESSAGES.excelLoading;
      successMessage = REPORT_MESSAGES.excelSuccess;
      errorMessage = REPORT_MESSAGES.excelError;
    }

    const loadingToastId = showLoading(loadingMessage);

    try {
      setExporting(kind);

      if (kind === 'csv') exportToCSV(payload);
      if (kind === 'pdf') await exportToPDF(payload);
      if (kind === 'excel') await exportToExcel(payload);

      dismissToast(loadingToastId);
      showSuccess(successMessage);
    } catch (err) {
      dismissToast(loadingToastId);
      showApiErrorToast(err, errorMessage);
      setError(errorMessage.title);
    } finally {
      setExporting(null);
    }
  };

  const hasComparison = monthlyRows.length > 1;

  const validateDateFilters = () => {
    if (startDate && endDate && endDate < startDate) {
      setFiltersError('A data final não pode ser menor que a data inicial.');
      showWarning({
        title: 'Período inválido.',
        description: 'A data final precisa ser igual ou maior que a data inicial.',
      });
      return false;
    }

    setFiltersError('');
    return true;
  };

  const onApplyFilters = async () => {
    if (!validateDateFilters()) return;
    await loadData();
    showInfo(FILTER_MESSAGES.applied);
  };

  const onClearFilters = async () => {
    setStatus('TODOS');
    setStartDate('');
    setEndDate('');
    setAllPeriods(true);
    setFiltersError('');
    showInfo(FILTER_MESSAGES.cleared);
  };

  useEffect(() => {
    if (status === 'TODOS' && !startDate && !endDate && allPeriods) {
      void loadData({ silent: true });
    }
  }, [allPeriods, endDate, loadData, startDate, status]);

  return (
    <>
      <SectionTitle title="Relatórios" subtitle="Extrato geral, comparativo mensal e exportação." />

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

      <section className={`${pageCardClass} mt-4`}>
        <div className="grid gap-3 md:grid-cols-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-brand-text">Status</span>
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="TODOS">Todos</option>
              <option value="CONCLUIDA">Concluída</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-brand-text">Data inicial</span>
            <input
              className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-brand-text">Data final</span>
            <input
              className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={() => void onApplyFilters()}
            className="h-12 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white md:self-end"
          >
            Aplicar filtros
          </button>
          <button
            type="button"
            onClick={() => void onClearFilters()}
            className="h-12 rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-text md:self-end"
          >
            Limpar
          </button>
        </div>
        {filtersError && <p className="mt-3 text-sm text-red-700">{filtersError}</p>}
      </section>

      {loading ? (
        <section className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonCard key={`summary-skeleton-${index}`} />
          ))}
        </section>
      ) : (
        <section className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total bruto acumulado" value={formatCurrency(summary.totalGross)} />
          <StatCard title="Total considerado" value={formatCurrency(summary.totalConsidered)} />
          <StatCard title="Total líquido acumulado" value={formatCurrency(summary.totalNet)} highlight />
          <StatCard title="Gasto com gasolina" value={formatCurrency(summary.totalFuel)} />
          <StatCard title="Km rodados" value={formatKm(summary.totalKm)} />
          <StatCard title="Litros consumidos" value={`${formatNumber(summary.totalLiters)} L`} />
          <StatCard title="Total de rotas" value={formatNumber(summary.totalRoutes, 0)} />
          <StatCard title="Rotas concluídas" value={formatNumber(summary.completedRoutes, 0)} />
          <StatCard title="Rotas canceladas" value={formatNumber(summary.canceledRoutes, 0)} />
          <StatCard title="Média de lucro por rota" value={formatCurrency(summary.averageProfitPerRoute)} />
          <StatCard title="Lucro médio por km" value={formatCurrency(summary.averageProfitPerKm)} />
          <StatCard title="Custo médio por km" value={formatCurrency(summary.averageCostPerKm)} />
        </section>
      )}

      <section className={`${pageCardClass} mt-4`}>
        <SectionTitle title="Comparativo mensal" />

        {!hasComparison && <EmptyPanel title="Cadastre rotas em outros meses para comparar períodos." description="Quando houver mais meses com dados, o comparativo será exibido aqui." />}

        {hasComparison && (
          <div className="overflow-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-brand-border text-xs uppercase tracking-[0.03em] text-brand-muted">
                  <th className="py-3">Mês</th>
                  <th>Bruto</th>
                  <th>Considerado</th>
                  <th>Gasolina</th>
                  <th>Líquido</th>
                  <th>Km</th>
                  <th>Rotas</th>
                </tr>
              </thead>
              <tbody>
                {monthlyRows.map((row) => (
                  <tr key={row.month} className="border-b border-brand-border/60 text-sm text-brand-text">
                    <td className="py-3 font-semibold">{row.month}</td>
                    <td>{formatCurrency(row.gross)}</td>
                    <td>{formatCurrency(row.considered)}</td>
                    <td>{formatCurrency(row.fuel)}</td>
                    <td>{formatCurrency(row.net)}</td>
                    <td>{formatKm(row.km)}</td>
                    <td>{row.routes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={`${pageCardClass} mt-4`}>
        <SectionTitle title="Formatos de exportação" subtitle="Baixe os dados do período visualizado." />

        <div className="grid gap-3 md:grid-cols-3">
          <ExportCard
            icon={<FileText size={18} />}
            title="CSV"
            description="Baixar planilha simples"
            buttonLabel="Exportar CSV"
            loading={exporting === 'csv'}
            onClick={() => void onExport('csv')}
          />
          <ExportCard
            icon={<FileText size={18} />}
            title="PDF"
            description="Relatório visual para impressão"
            buttonLabel="Exportar PDF"
            loading={exporting === 'pdf'}
            onClick={() => void onExport('pdf')}
          />
          <ExportCard
            icon={<FileSpreadsheet size={18} />}
            title="Excel"
            description="Planilha completa com abas"
            buttonLabel="Exportar Excel"
            loading={exporting === 'excel'}
            onClick={() => void onExport('excel')}
          />
        </div>
      </section>

      {!loading && routes.length === 0 && (
        <section className="mt-4">
          <EmptyPanel
            title="Relatórios ainda não disponíveis."
            description="Cadastre rotas para gerar extrato, comparativos e exportações."
          />
        </section>
      )}

      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <AppFooter />
    </>
  );
};

const ExportCard = ({
  icon,
  title,
  description,
  buttonLabel,
  loading,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  loading: boolean;
  onClick: () => void;
}) => (
  <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-soft">
    <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-page text-brand-navy">{icon}</div>
    <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-brand-text">{title}</h3>
    <p className="mt-1 text-sm text-brand-muted">{description}</p>

    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {loading ? 'Gerando...' : buttonLabel}
    </button>
  </article>
);
