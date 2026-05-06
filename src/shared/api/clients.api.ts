import { request } from './http';
import type { BackendClient } from '../types/backend';

interface ListClientsResponse {
  clients: BackendClient[];
}

interface MeClientResponse {
  client: BackendClient;
}

interface CreateClientResponse {
  client: BackendClient;
  adminUser: {
    id: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
  };
  apiKey: string;
}

export const clientsApi = {
  list: (token: string) =>
    request<ListClientsResponse>('/clients', {
      method: 'GET',
      token,
    }),

  me: (token: string) =>
    request<MeClientResponse>('/clients/me', {
      method: 'GET',
      token,
    }),

  create: (
    token: string,
    payload: {
      company_name: string;
      client_email: string;
      admin_name: string;
      admin_email: string;
      admin_password: string;
    },
  ) =>
    request<CreateClientResponse>('/clients', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateLlmConfig: (
    token: string,
    payload: {
      llm_provider: 'openai' | 'huggingface' | 'ollama';
      llm_model: string;
      llm_api_key: string;
    },
  ) =>
    request<{ client: { id: string; llm_provider: string | null; llm_model: string | null; llm_api_key: string | null } }>(
      '/clients/llm-config',
      {
        method: 'PATCH',
        token,
        body: payload,
      },
    ),

  updateWidgetConfig: (
    token: string,
    payload: {
      client_id: string;
      allowed_origins: string[];
      widget_settings: Record<string, unknown>;
    },
  ) =>
    request<{ client: BackendClient }>('/clients/widget-config', {
      method: 'PATCH',
      token,
      body: payload,
    }),

  embedConfig: (token: string, clientId?: string) =>
    request<{
      client_id: string;
      allowed_origins: string[];
      widget_settings: unknown;
      embed_script_url: string;
    }>(`/clients/embed-config${clientId ? `?client_id=${encodeURIComponent(clientId)}` : ''}`, {
      method: 'GET',
      token,
    }),

  updateClientValidity: (
    token: string,
    clientId: string,
    payload: {
      is_active?: boolean;
      key_expires_at?: string | null;
    },
  ) =>
    request<{ client: BackendClient }>(`/clients/${clientId}/validity`, {
      method: 'PATCH',
      token,
      body: payload,
    }),
};
