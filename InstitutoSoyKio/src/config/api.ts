/**
 * Configuracion centralizada de la API.
 * Todas las llamadas al backend pasan por aqui.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

type ApiEnvelope = {
  success?: boolean;
  data?: unknown;
  message?: string;
  detail?: string;
  [key: string]: unknown;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function unwrapApiResponse<T>(json: unknown): T {
  if (!isPlainObject(json) || !('success' in json)) {
    return json as T;
  }

  const envelope = json as ApiEnvelope;

  if (envelope.success === false) {
    throw new Error(envelope.message || 'La API respondio con error');
  }

  if ('data' in envelope) {
    return envelope.data as T;
  }

  const payload = { ...envelope };
  delete payload.success;
  return payload as T;
}

async function api<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...rest } = options;

  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => search.append(k, String(v)));
    url += `?${search.toString()}`;
  }

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...((rest.headers as Record<string, string>) || {}),
    },
    ...rest,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = isPlainObject(errorBody) && typeof errorBody.message === 'string'
      ? errorBody.message
      : `Error ${response.status}: ${response.statusText}`;
    throw new Error(message);
  }

  const json = await response.json();
  return unwrapApiResponse<T>(json);
}

export const apiClient = {
  get: <T>(endpoint: string, params?: Record<string, string | number | boolean>) =>
    api<T>(endpoint, { method: 'GET', params }),

  post: <T>(endpoint: string, body: unknown) =>
    api<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),

  patch: <T>(endpoint: string, body: unknown) =>
    api<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(endpoint: string) =>
    api<T>(endpoint, { method: 'DELETE' }),
};

export { API_BASE_URL };
