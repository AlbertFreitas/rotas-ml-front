import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { deleteRoute, getRoutes } from '../api/dashboardApi';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { EmptyState, SectionTitle } from '../components/ui';
import type { RouteRecord } from '../types/api';
import { getUserErrorMessage } from '../utils/apiError';
import { formatCurrency, formatNumber, formatShortDate } from '../utils/format';

export const RoutesPage = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('TODOS');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRoutes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getRoutes({
        status: status !== 'TODOS' ? status : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setRoutes(data);
    } catch (err) {
      setError(getUserErrorMessage(err, 'Não foi possível carregar as rotas.'));
    } finally {
      setLoading(false);
    }
  }, [status, startDate, endDate]);

  useEffect(() => {
    void loadRoutes();
  }, [loadRoutes]);

  const filteredRoutes = useMemo(() => {
    if (!search.trim()) return routes;
    return routes.filter((route) => route.route_name.toLowerCase().includes(search.toLowerCase()));
  }, [routes, search]);

  const onDeleteRoute = async (id: string, name: string) => {
    const confirmed = window.confirm(`Deseja excluir a rota "${name}"?`);
    if (!confirmed) return;

    try {
      await deleteRoute(id);
      await loadRoutes();
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao excluir rota. Tente novamente.'));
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ex: Zona Sul"
              />
            </div>
          </label>
          <Field label="Status">
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="TODOS">Todos</option>
              <option value="CONCLUIDA">Concluída</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </Field>
          <Field label="Data inicial">
            <input className="field" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="Data final">
            <input className="field" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </Field>
          <div className="flex items-end gap-2">
            <button type="button" onClick={() => void loadRoutes()} className="h-12 rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white">
              Aplicar
            </button>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatus('TODOS');
                setStartDate('');
                setEndDate('');
              }}
              className="h-12 rounded-xl border border-brand-border px-4 text-sm font-semibold text-brand-text"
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
                <input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ex: Centro" />
              </Field>
              <Field label="Status">
                <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="TODOS">Todos</option>
                  <option value="CONCLUIDA">Concluída</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
              </Field>
              <Field label="Data inicial">
                <input className="field" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </Field>
              <Field label="Data final">
                <input className="field" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </Field>
              <button type="button" onClick={() => void loadRoutes()} className="h-12 w-full rounded-xl bg-brand-navy text-sm font-semibold text-white">
                Aplicar filtros
              </button>
            </div>
          )}
        </div>
      </section>

      <section className={pageCardClass}>
        {loading && <p className="text-sm text-brand-muted">Carregando rotas...</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}

        {!loading && filteredRoutes.length === 0 && <EmptyState text="Nenhuma rota encontrada com os filtros atuais." />}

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
                  <td className="font-semibold">{route.route_name}</td>
                  <td>{route.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}</td>
                  <td>{formatCurrency(Number(route.gross_amount))}</td>
                  <td>{formatCurrency(Number(route.considered_amount))}</td>
                  <td>{formatNumber(Number(route.km), 0)}</td>
                  <td>{formatCurrency(Number(route.fuel_cost))}</td>
                  <td>{formatCurrency(Number(route.net_amount))}</td>
                  <td>{formatCurrency(Number(route.profit_per_km))}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Editar rota"
                        title="Edição de rota em breve"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-brand-muted"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Excluir rota"
                        onClick={() => void onDeleteRoute(route.id, route.route_name)}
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
                  <h3 className="text-sm font-semibold text-brand-text">{route.route_name}</h3>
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
                <p>Bruto: <strong>{formatCurrency(Number(route.gross_amount))}</strong></p>
                <p>Gasolina: <strong>{formatCurrency(Number(route.fuel_cost))}</strong></p>
                <p>Líquido: <strong>{formatCurrency(Number(route.net_amount))}</strong></p>
                <p>Lucro/km: <strong>{formatCurrency(Number(route.profit_per_km))}</strong></p>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Editar rota"
                  title="Edição de rota em breve"
                  className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-brand-border px-3 text-xs font-semibold text-brand-text"
                >
                  <Pencil size={14} /> Editar
                </button>
                <button
                  type="button"
                  aria-label="Excluir rota"
                  onClick={() => void onDeleteRoute(route.id, route.route_name)}
                  className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-brand-red"
                >
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            </article>
          ))}
        </div>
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
