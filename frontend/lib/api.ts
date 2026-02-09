import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// === Types ===
export interface Snapshot {
  id: string;
  date: string;
  total_assets: number;
  income_received: number;
  note: string;
  calculated_expense: number;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  expense_type: '專案' | '固定' | '例外';
  description: string;
  project_name: string;
  is_personal: boolean;  // 新增：是否為個人支出
}

export interface Receivable {
  id: string;
  date: string;
  amount: number;
  description: string;
  is_settled: boolean;
  settled_date: string | null;
}

export interface CreditCard {
  id: string;
  date: string;
  amount: number;
  description: string;
  is_settled: boolean;
  settled_date: string | null;
}

export interface IntervalMetric {
  end_date: string;
  period_label: string;
  days: number;
  burn_rate_total: number;
  burn_rate_variable: number;
  total_assets: number;
  status: 'Safe' | 'Danger';
}

export interface LatestMetrics {
  total_assets: number;
  burn_rate_variable: number;
  burn_rate_total: number;
  runway_days: number;
  period_label: string;
  status: string;
}

// === Snapshots API ===
export const snapshotsApi = {
  getAll: () => api.get<Snapshot[]>('/api/snapshots'),
  getOne: (id: string) => api.get<Snapshot>(`/api/snapshots/${id}`),
  create: (data: Omit<Snapshot, 'id' | 'calculated_expense'>) =>
    api.post<Snapshot>('/api/snapshots', data),
  update: (id: string, data: Omit<Snapshot, 'id' | 'calculated_expense'>) =>
    api.put<Snapshot>(`/api/snapshots/${id}`, data),
  delete: (id: string) => api.delete(`/api/snapshots/${id}`),
};

// === Transactions API (Expenses) ===
export const transactionsApi = {
  getAll: () => api.get<Transaction[]>('/api/transactions'),
  getByType: (expenseType: string) =>
    api.get<Transaction[]>(`/api/transactions/by-type/${expenseType}`),
  create: (data: Omit<Transaction, 'id'>) =>
    api.post<Transaction>('/api/transactions', data),
  update: (id: string, data: Omit<Transaction, 'id'>) =>
    api.put<Transaction>(`/api/transactions/${id}`, data),
  delete: (id: string) => api.delete(`/api/transactions/${id}`),
};

// === Receivables API ===
export const receivablesApi = {
  getAll: () => api.get<Receivable[]>('/api/receivables'),
  create: (data: Omit<Receivable, 'id'>) =>
    api.post<Receivable>('/api/receivables', data),
  update: (id: string, data: Omit<Receivable, 'id'>) =>
    api.put<Receivable>(`/api/receivables/${id}`, data),
  delete: (id: string) => api.delete(`/api/receivables/${id}`),
};

// === Credit Cards API ===
export const creditCardsApi = {
  getAll: () => api.get<CreditCard[]>('/api/credit-cards'),
  create: (data: Omit<CreditCard, 'id'>) =>
    api.post<CreditCard>('/api/credit-cards', data),
  update: (id: string, data: Omit<CreditCard, 'id'>) =>
    api.put<CreditCard>(`/api/credit-cards/${id}`, data),
  delete: (id: string) => api.delete(`/api/credit-cards/${id}`),
};

// === Analytics API ===
export const analyticsApi = {
  getIntervals: () => api.get<IntervalMetric[]>('/api/analytics/intervals'),
  getLatest: () => api.get<LatestMetrics>('/api/analytics/latest'),
};

export default api;
