import { request } from './http';
import type { BackendUser } from '../types/backend';

interface LoginResponse {
  token: string;
  user: BackendUser;
}

interface RefreshResponse {
  token: string;
}

interface MeResponse {
  user: BackendUser;
}

interface BootstrapOwnerInput {
  name: string;
  email: string;
  password: string;
}

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      withCredentials: true,
    }),

  refresh: () =>
    request<RefreshResponse>('/auth/refresh', {
      method: 'POST',
      withCredentials: true,
    }),

  me: (token: string) =>
    request<MeResponse>('/auth/me', {
      method: 'GET',
      token,
    }),

  logout: () =>
    request<{ message: string }>('/auth/logout', {
      method: 'POST',
      withCredentials: true,
    }),

  bootstrapOwner: (payload: BootstrapOwnerInput) =>
    request('/auth/bootstrap-owner', {
      method: 'POST',
      body: payload,
    }),
};
