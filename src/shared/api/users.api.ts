import { request } from './http';
import type { BackendUser } from '../types/backend';

export const usersApi = {
  list: (token: string, clientId?: string) =>
    request<{ users: BackendUser[] }>(`/users${clientId ? `?client_id=${encodeURIComponent(clientId)}` : ''}`, {
      method: 'GET',
      token,
    }),

  create: (
    token: string,
    payload: {
      name: string;
      email: string;
      password: string;
      role: 'admin' | 'member';
    },
  ) =>
    request<{ user: BackendUser }>('/users', {
      method: 'POST',
      token,
      body: payload,
    }),

  update: (
    token: string,
    userId: string,
    payload: { name?: string; role?: 'admin' | 'member'; is_active?: boolean },
  ) =>
    request<{ user: BackendUser }>(`/users/${userId}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  remove: (token: string, userId: string) =>
    request<{ message: string }>(`/users/${userId}`, {
      method: 'DELETE',
      token,
    }),
};
