export type RouteStatus = 'CONCLUIDA' | 'CANCELADA';

export interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  role: 'user' | 'admin';
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Vehicle {
  id: string;
  user_id: string;
  name: string;
  consumption_km_l: string;
  fuel_price: string;
  is_default: boolean;
}

export interface RouteRecord {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  route_name: string;
  route_date: string;
  status: RouteStatus;
  gross_amount: string;
  considered_amount: string;
  km: string;
  consumption_km_l: string;
  fuel_price: string;
  fuel_liters: string;
  fuel_cost: string;
  net_amount: string;
  profit_per_km: string;
  cost_per_km: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SummaryCards {
  totalGross: number;
  totalConsidered: number;
  totalNet: number;
  totalFuel: number;
  totalLiters: number;
  totalKm: number;
  totalRoutes: number;
  completedRoutes: number;
  canceledRoutes: number;
  averageProfitPerRoute: number;
  averageProfitPerKm: number;
  averageCostPerKm: number;
}

export interface DashboardSummaryResponse {
  period: {
    month: number | null;
    year: number | null;
    startDate: string | null;
    endDate: string | null;
  };
  cards: SummaryCards;
  quick: {
    today: SummaryCards;
    week: SummaryCards;
    month: SummaryCards;
  };
}

export interface DailyChartRow {
  date: string;
  gross: number;
  considered: number;
  fuel: number;
  net: number;
}

export interface DashboardChartsResponse {
  daily: DailyChartRow[];
  brutoVsLiquido: Array<{
    date: string;
    gross: number;
    net: number;
  }>;
}

export interface MonthlyComparisonRow {
  month: string;
  gross: number;
  fuel: number;
  net: number;
  km: number;
  routes: number;
}

export interface DashboardAnalysisResponse {
  month: number | null;
  year: number | null;
  summary: SummaryCards;
  insights: {
    bestRoute: {
      id: string;
      routeName: string;
      date: string;
      netAmount: number;
    } | null;
    kmInsight: {
      totalKm: number;
      averageCostPerKm: number;
    };
    canceledRoutes: number;
    worstProfitRoute: {
      id: string;
      routeName: string;
      profitPerKm: number;
    } | null;
  };
}
