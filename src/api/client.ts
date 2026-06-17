const API_URL = import.meta.env.VITE_URL_BACKEND || '';
const AUTH_TOKEN_KEY = 'azlive_auth_token';
const FALLBACK_TOKEN = 'f5ced7b1d05bbce2f5d73870049c9e94638d5c0c';

export const DEFAULT_VENDEUR_ID = Number(import.meta.env.VITE_VENDEUR_ID || 1);

export function getAuthToken(): string {
  return localStorage.getItem(AUTH_TOKEN_KEY) || FALLBACK_TOKEN;
}

export function getJsonHeaders(): Record<string, string> {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Token ${token}` } : {}),
  };
}

export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Token ${token}` } : {};
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${path.replace(/^\//, '')}`;
  const response = await fetch(url, options);

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const detail =
      payload && typeof payload === 'object' && 'detail' in payload
        ? String((payload as { detail: unknown }).detail)
        : `Erreur API (${response.status})`;
    throw new ApiError(detail, response.status, payload);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export async function fetchPaginated<T>(path: string): Promise<T[]> {
  const response = await apiRequest<PaginatedResponse<T> | T[]>(path, {
    method: 'GET',
    headers: getJsonHeaders(),
  });
  return Array.isArray(response) ? response : response.results ?? [];
}
