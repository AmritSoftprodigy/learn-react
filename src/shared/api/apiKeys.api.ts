import { request } from './http';
import type { BackendApiKey } from '../types/backend';

export const apiKeysApi = {
  getMyPublic: (token: string) =>
    request<{ apiKey: BackendApiKey }>('/api-keys/my/public', {
      method: 'GET',
      token,
    }),

  regenerateMyPublic: (token: string) =>
    request<{ apiKey: BackendApiKey }>('/api-keys/my/public/regenerate', {
      method: 'POST',
      token,
    }),

  list: (token: string, clientId: string) =>
    request<{ apiKeys: BackendApiKey[] }>(`/api-keys?client_id=${encodeURIComponent(clientId)}`, {
      method: 'GET',
      token,
    }),

  create: (token: string, client_id: string, key_type: 'publishable' | 'secret' = 'publishable') =>
    request<{ apiKey: BackendApiKey }>('/api-keys', {
      method: 'POST',
      token,
      body: { client_id, key_type },
    }),

  setActiveState: (token: string, id: string, is_active: boolean) =>
    request<{ apiKey: BackendApiKey }>(`/api-keys/${id}`, {
      method: 'PATCH',
      token,
      body: { is_active },
    }),

  rotate: (token: string, id: string) =>
    request<{ apiKey: BackendApiKey }>(`/api-keys/${id}/rotate`, {
      method: 'POST',
      token,
    }),

  remove: (token: string, id: string) =>
    request<{ message: string }>(`/api-keys/${id}`, {
      method: 'DELETE',
      token,
    }),

  updatePolicy: (
    token: string,
    id: string,
    payload: {
      rate_limit_per_minute?: number;
      monthly_quota_messages?: number;
      expires_at?: string | null;
    },
  ) =>
    request<{ apiKey: BackendApiKey }>(`/api-keys/${id}/policy`, {
      method: 'PATCH',
      token,
      body: payload,
    }),
};
