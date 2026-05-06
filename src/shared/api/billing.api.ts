import { request } from './http';
import type { BackendCurrentCycleBill, BackendUsageSummary } from '../types/backend';

export const billingApi = {
  usageSummary: (token: string, days = 30, client_id?: string) =>
    request<{ usage: BackendUsageSummary }>(
      `/billing/usage-summary?days=${days}${client_id ? `&client_id=${encodeURIComponent(client_id)}` : ''}`,
      {
        method: 'GET',
        token,
      },
    ),

  currentCycle: (token: string, client_id?: string) =>
    request<{ bill: BackendCurrentCycleBill }>(
      `/billing/current-cycle${client_id ? `?client_id=${encodeURIComponent(client_id)}` : ''}`,
      {
        method: 'GET',
        token,
      },
    ),

  invoices: (token: string, client_id?: string) =>
    request<{ invoices: Array<Record<string, unknown>> }>(
      `/billing/invoices${client_id ? `?client_id=${encodeURIComponent(client_id)}` : ''}`,
      {
        method: 'GET',
        token,
      },
    ),
};
