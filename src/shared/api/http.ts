import { env } from '../config/env';

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string | null;
  withCredentials?: boolean;
  retryOnAuthFailure?: boolean;
}

interface AuthHandlers {
  getAccessToken: () => string | null;
  onTokenRefreshed: (token: string) => void;
  onRefreshFailure: () => void;
}

const authHandlers: AuthHandlers = {
  getAccessToken: () => null,
  onTokenRefreshed: () => undefined,
  onRefreshFailure: () => undefined,
};

let refreshInFlight: Promise<string> | null = null;

export const configureAuthHandlers = (handlers: Partial<AuthHandlers>) => {
  if (handlers.getAccessToken) authHandlers.getAccessToken = handlers.getAccessToken;
  if (handlers.onTokenRefreshed) authHandlers.onTokenRefreshed = handlers.onTokenRefreshed;
  if (handlers.onRefreshFailure) authHandlers.onRefreshFailure = handlers.onRefreshFailure;
};

const doFetch = async (
  path: string,
  options: RequestOptions,
  resolvedToken: string | null,
): Promise<Response> => {
  const { headers, body, withCredentials, ...init } = options;
  const isFormData = body instanceof FormData;

  return fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    credentials: withCredentials ? 'include' : 'same-origin',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {}),
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });
};

const readResponseJson = async <T>(response: Response): Promise<T> => {
  const data = (await response.json().catch(() => null)) as T | null;
  return data as T;
};

const refreshAccessToken = async (): Promise<string> => {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${env.apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then(async (response) => {
        const data = (await readResponseJson<{ token?: string; message?: string }>(response)) ?? null;
        if (!response.ok || !data?.token) {
          throw new ApiError(response.status, data?.message ?? 'Session expired');
        }
        return data.token;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }

  return refreshInFlight;
};

export const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const {
    token,
    retryOnAuthFailure = true,
    withCredentials = false,
    method,
    ...rest
  } = options;

  const resolvedToken = token ?? authHandlers.getAccessToken();
  let response = await doFetch(path, { ...rest, method, withCredentials }, resolvedToken);

  if (response.status === 401 && retryOnAuthFailure && path !== '/auth/login' && path !== '/auth/refresh') {
    try {
      const nextToken = await refreshAccessToken();
      authHandlers.onTokenRefreshed(nextToken);
      response = await doFetch(path, { ...rest, method, withCredentials }, nextToken);
    } catch {
      authHandlers.onRefreshFailure();
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
  }

  const data = (await response.json().catch(() => null)) as { message?: string } | null;

  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? 'Request failed');
  }

  return data as T;
};
