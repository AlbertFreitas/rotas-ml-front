import { http } from '../lib/http';
import type {
  DashboardAnalysisResponse,
  DashboardChartsResponse,
  DashboardSummaryResponse,
  MonthlyComparisonRow,
  RouteRecord,
  SummaryCards,
  Vehicle,
} from '../types/api';

export interface PeriodParams {
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
  status?: string;
}

export interface HistoryFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  month?: number;
  year?: number;
}

export const getDashboardSummary = async (params: PeriodParams): Promise<DashboardSummaryResponse> => {
  const { data } = await http.get<DashboardSummaryResponse>('/dashboard/summary', { params });
  return data;
};

export const getDashboardCharts = async (params: PeriodParams): Promise<DashboardChartsResponse> => {
  const { data } = await http.get<DashboardChartsResponse>('/dashboard/charts', { params });
  return data;
};

export const getDashboardAnalysis = async (params: PeriodParams): Promise<DashboardAnalysisResponse> => {
  const { data } = await http.get<DashboardAnalysisResponse>('/dashboard/analysis', { params });
  return data;
};

export const getMonthlyComparison = async (): Promise<MonthlyComparisonRow[]> => {
  const { data } = await http.get<MonthlyComparisonRow[]>('/dashboard/monthly-comparison');
  return data;
};

export const getStatement = async (): Promise<SummaryCards> => {
  const { data } = await http.get<SummaryCards>('/dashboard/statement');
  return data;
};

export const getRoutes = async (params: HistoryFilters): Promise<RouteRecord[]> => {
  const { data } = await http.get<RouteRecord[]>('/routes', { params });
  return data;
};

export interface CreateRoutePayload {
  routeName: string;
  routeDate: string;
  status: 'CONCLUIDA' | 'CANCELADA';
  grossAmount: number;
  km: number;
  consumptionKmL: number;
  fuelPrice: number;
  notes?: string;
}

export type UpdateRoutePayload = CreateRoutePayload;

export const createRoute = async (payload: CreateRoutePayload): Promise<RouteRecord> => {
  const { data } = await http.post<RouteRecord>('/routes', payload);
  return data;
};

export const getRouteById = async (id: string): Promise<RouteRecord> => {
  const { data } = await http.get<RouteRecord>(`/routes/${id}`);
  return data;
};

export const updateRoute = async (id: string, payload: UpdateRoutePayload): Promise<RouteRecord> => {
  const { data } = await http.put<RouteRecord>(`/routes/${id}`, payload);
  return data;
};

export const deleteRoute = async (id: string): Promise<void> => {
  await http.delete(`/routes/${id}`);
};

export const getVehicle = async (): Promise<Vehicle | null> => {
  const { data } = await http.get<Vehicle | null>('/vehicles/me');
  return data;
};

export interface UpsertVehiclePayload {
  name: string;
  consumptionKmL: number;
  fuelPrice: number;
}

export const upsertVehicle = async (payload: UpsertVehiclePayload): Promise<Vehicle> => {
  const { data } = await http.put<Vehicle>('/vehicles/me', payload);
  return data;
};
