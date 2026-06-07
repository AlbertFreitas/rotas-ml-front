import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Eye, FileText, Loader2, Pencil, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deleteRoute, getRoutes, type HistoryFilters } from '../api/dashboardApi';
import { FILTER_MESSAGES, ROUTE_MESSAGES } from '../constants/feedbackMessages';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { RouteDetailsModal } from '../components/routes/RouteDetailsModal';
import { RouteEditModal } from '../components/routes/RouteEditModal';
import { EmptyPanel, SectionTitle, SkeletonBlock } from '../components/ui';
import { showApiErrorToast, showInfo, showLoading, showSuccess, showWarning, dismissToast } from '../lib/toast';
import type { RouteRecord } from '../types/api';
import { getUserErrorMessage } from '../utils/apiError';
import { formatCurrency, formatCurrencyPerKm, formatNumber, formatShortDate } from '../utils/format';

type RouteFilters = {
  search: string;
  status: string;
  startDate: string;
  endDate: string;
};

type ConfirmRoute = {
  id: string;
  name: string;
} | null;

const defaultFilters: RouteFilters = {
  search: '',
  status: 'TODOS',
  startDate: '',
  endDate: '',
};

export const RoutesPage = () => {
  const [filters, setFilters] = useState<RouteFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [filtersError, setFiltersError] = useState('');

  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmRoute, setConfirmRoute] = useState<ConfirmRoute>(null);
  const [selectedRoute, setSelectedRoute] = useState<RouteRecord | null>(null);
  const [editingRoute, setEditingRoute] = useState<RouteRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRoutes = useCallback(async (nextFilters: RouteFilters, options?: { silent?: boolean }) => {
    setLoading(true);
    setError('');

    const params: HistoryFilters = {
      status: nextFilters.status !== 'TODOS' ? nextFilters.status : undefined,
      startDate: nextFilters.startDate || undefined,
      endDate: nextFilters.endDate || undefined,
    };

    try {
      const data = await getRoutes(params);
      setRoutes(data);
    } catch (err) {
      const message = getUserErrorMessage(err, 'Não foi possível carregar as rotas.');
      setError(message);
      if (!options?.silent) {
        showApiErrorToast(err, { title: 'Não foi possível carregar as rotas.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRoutes(defaultFilters, { silent: true });
  }, [fetchRoutes]);

  const filteredRoutes = useMemo(() => {
    if (!filters.search.trim()) return routes;
    return routes.filter((route) => route.route_name.toLowerCase().includes(filters.search.toLowerCase()));
  }, [routes, filters.search]);

  const validateDates = () => {
    if (filters.startDate && filters.endDate && filters.endDate < filters.startDate) {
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

  const handleApplyFilters = async () => {
    if (!validateDates()) return;
    await fetchRoutes(filters);
    showInfo(FILTER_MESSAGES.applied);
  };

  const handleClearFilters = async () => {
    setFilters(defaultFilters);
    setFiltersError('');
    await fetchRoutes(defaultFilters);
    showInfo(FILTER_MESSAGES.cleared);
  };

  const confirmDeleteRoute = (id: string, name: string) => {
    setConfirmRoute({ id, name });
  };

  const openRouteDetails = (route: RouteRecord) => {
    if (!route) {
      showWarning(ROUTE_MESSAGES.detailsError);
      return;
    }

    setSelectedRoute(route);
  };

  const openRouteEditor = (route: RouteRecord) => {
    setEditingRoute(route);
  };

  const onDeleteRoute = async () => {
    if (!confirmRoute) return;

    setDeleting(true);
    const loadingToastId = showLoading(ROUTE_MESSAGES.deleteLoading);

    try {
      await deleteRoute(confirmRoute.id);
      await fetchRoutes(filters);
      dismissToast(loadingToastId);
      showSuccess(ROUTE_MESSAGES.deleteSuccess);
      setConfirmRoute(null);
    } catch (err) {
      dismissToast(loadingToastId);
      showApiErrorToast(err, ROUTE_MESSAGES.deleteError);
      setError(getUserErrorMessage(err, ROUTE_MESSAGES.deleteError.title));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <SectionTitle title="Rotas" subtitle="Consulte, filtre e gerencie seu histórico." />

      <section className={`${pageCardClass} mb-4`}>
        <div className="hidden grid-cols-6 gap-3 md:grid">
          <label className="col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-brand-text">Busca por rota</span>
            <div className="field flex items-center gap-2">
              <Search size={16} className="text-brand-muted" />
              <input
                className="w-full border-0 bg-transparent text-sm outline-none"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Ex: Zona Sul"
              />
            </div>
          </label>
          <Field label="Status">
            <select className="field" value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}>
              <option value="TODOS">Todos</option>
              <option value="CONCLUIDA">Concluída</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </Field>
          <Field label="Data inicial">
            <input
              className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
            />
          </Field>
          <Field label="Data final">
            <input
              className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
            />
          </Field>
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => void handleApplyFilters()}
              disabled={loading}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              Aplicar
            </button>
            <button
              type="button"
              onClick={() => void handleClearFilters()}
              disabled={loading}
              className="h-12 rounded-xl border border-brand-border px-4 text-sm font-semibold text-brand-text disabled:opacity-60"
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setShowFilters((state) => !state)}
            className="h-12 w-full rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-text"
          >
            {showFilters ? 'Ocultar filtros' : 'Filtrar'}
          </button>

          {showFilters && (
            <div className="mt-3 space-y-3">
              <Field label="Busca por rota">
                <input
                  className="field"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="Ex: Centro"
                />
              </Field>
              <Field label="Status">
                <select className="field" value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}>
                  <option value="TODOS">Todos</option>
                  <option value="CONCLUIDA">Concluída</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
              </Field>
              <Field label="Data inicial">
                <input
                  className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
                />
              </Field>
              <Field label="Data final">
                <input
                  className={`field ${filtersError ? 'border-red-300 focus:border-red-400' : ''}`}
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
                />
              </Field>
              <button
                type="button"
                onClick={() => void handleApplyFilters()}
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-navy text-sm font-semibold text-white disabled:opacity-60"
              >
                {loading && <Loader2 size={15} className="animate-spin" />}
                Aplicar filtros
              </button>
              <button
                type="button"
                onClick={() => void handleClearFilters()}
                disabled={loading}
                className="h-12 w-full rounded-xl border border-brand-border bg-white text-sm font-semibold text-brand-text disabled:opacity-60"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>

        {filtersError && <p className="mt-3 text-sm text-red-700">{filtersError}</p>}
      </section>

      <section className={pageCardClass}>
        {loading && (
          <div className="space-y-3">
            <SkeletonBlock className="h-10 w-full" />
            <SkeletonBlock className="h-10 w-full" />
            <SkeletonBlock className="h-10 w-full" />
          </div>
        )}
        {!loading && error && <p className="text-sm text-red-700">{error}</p>}

        {!loading && filteredRoutes.length === 0 && (
          <EmptyPanel
            title="Nenhuma rota encontrada."
            description="Altere os filtros ou cadastre uma nova rota."
            action={
              <Link
                to="/nova-rota"
                className="inline-flex min-h-12 items-center rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white"
              >
                Cadastrar primeira rota
              </Link>
            }
          />
        )}

        {!loading && filteredRoutes.length > 0 && (
          <>
            <div className="hidden overflow-auto md:block">
              <table className="w-full min-w-[1080px] text-left">
                <thead className="sticky top-0 bg-brand-card">
                  <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-[0.03em] text-brand-muted">
                    <th className="py-3">Data</th>
                    <th>Rota</th>
                    <th>Status</th>
                    <th>Bruto</th>
                    <th>Considerado</th>
                    <th>Km</th>
                    <th>Gasolina</th>
                    <th>Líquido</th>
                    <th>Lucro/km</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoutes.map((route) => (
                    <tr key={route.id} className="border-b border-brand-border/70 text-sm text-brand-text">
                      <td className="py-3">{formatShortDate(route.route_date)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{route.route_name}</span>
                          {route.notes?.trim() ? (
                            <span
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-page text-brand-navy"
                              title="Esta rota possui observações"
                              aria-label="Esta rota possui observações"
                            >
                              <FileText size={14} />
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td>{route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}</td>
                      <td>{formatCurrency(Number(route.gross_amount))}</td>
                      <td>{formatCurrency(Number(route.considered_amount))}</td>
                      <td>{formatNumber(Number(route.km), 0)}</td>
                      <td>{formatCurrency(Number(route.fuel_cost))}</td>
                      <td>{formatCurrency(Number(route.net_amount))}</td>
                      <td>{formatCurrencyPerKm(Number(route.profit_per_km))}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Ver detalhes da rota"
                            title="Ver detalhes da rota"
                            onClick={() => openRouteDetails(route)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-navy/20 text-brand-navy transition hover:bg-brand-page"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Editar rota"
                            title="Editar rota"
                            onClick={() => openRouteEditor(route)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-brand-muted"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Excluir rota"
                            onClick={() => confirmDeleteRoute(route.id, route.route_name)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-brand-red"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 md:hidden">
              {filteredRoutes.map((route) => (
                <article key={route.id} className="rounded-2xl border border-brand-border bg-white p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-brand-text">{route.route_name}</h3>
                        {route.notes?.trim() ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-page px-2 py-1 text-[11px] font-semibold text-brand-navy">
                            <FileText size={12} />
                            Com observação
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-brand-muted">{formatShortDate(route.route_date)}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        route.status === 'CONCLUIDA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-brand-text">
                    <p>
                      Bruto: <strong>{formatCurrency(Number(route.gross_amount))}</strong>
                    </p>
                    <p>
                      Gasolina: <strong>{formatCurrency(Number(route.fuel_cost))}</strong>
                    </p>
                    <p>
                      Líquido: <strong>{formatCurrency(Number(route.net_amount))}</strong>
                    </p>
                    <p>
                      Lucro/km: <strong>{formatCurrencyPerKm(Number(route.profit_per_km))}</strong>
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Ver detalhes da rota"
                      title="Ver detalhes da rota"
                      onClick={() => openRouteDetails(route)}
                      className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-brand-navy/20 px-3 text-xs font-semibold text-brand-navy"
                    >
                      <Eye size={14} /> Ver detalhes
                    </button>
                    <button
                      type="button"
                      aria-label="Editar rota"
                      title="Editar rota"
                      onClick={() => openRouteEditor(route)}
                      className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-brand-border px-3 text-xs font-semibold text-brand-text"
                    >
                      <Pencil size={14} /> Editar
                    </button>
                    <button
                      type="button"
                      aria-label="Excluir rota"
                      onClick={() => confirmDeleteRoute(route.id, route.route_name)}
                      className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-brand-red"
                    >
                      <Trash2 size={14} /> Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmRoute)}
        title="Excluir rota?"
        description="Essa ação removerá a rota do histórico e atualizará seus relatórios financeiros."
        confirmLabel="Excluir rota"
        onCancel={() => setConfirmRoute(null)}
        onConfirm={() => void onDeleteRoute()}
        loading={deleting}
      />

      <RouteDetailsModal
        route={selectedRoute}
        open={Boolean(selectedRoute)}
        onOpenChange={(open) => {
          if (!open) setSelectedRoute(null);
        }}
        onEdit={
          selectedRoute
            ? () => {
                setEditingRoute(selectedRoute);
                setSelectedRoute(null);
              }
            : undefined
        }
      />

      <RouteEditModal
        route={editingRoute}
        open={Boolean(editingRoute)}
        onOpenChange={(open) => {
          if (!open) setEditingRoute(null);
        }}
        onUpdated={async (updatedRoute) => {
          setRoutes((currentRoutes) => currentRoutes.map((route) => (route.id === updatedRoute.id ? updatedRoute : route)));
          setSelectedRoute((currentRoute) => (currentRoute?.id === updatedRoute.id ? updatedRoute : currentRoute));
          setEditingRoute(null);
          await fetchRoutes(filters, { silent: true });
        }}
      />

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
