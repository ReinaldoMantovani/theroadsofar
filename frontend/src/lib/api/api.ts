import axios from 'axios';

const TOKEN_KEY = 'trsf_access_token';
const REFRESH_TOKEN_KEY = 'trsf_refresh_token';

/** URL completa da API NestJS, ex.: https://api.theroadsofar.com.br/api/v1 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://api.theroadsofar.com.br/api/v1').replace(/\/$/, '');
/** Origem da API (sem /api/v1), usada para montar URLs de /uploads */
export const API_ORIGIN = (() => {
  try { return new URL(API_BASE_URL).origin; } catch { return ''; }
})();

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

const hasStorage = () => typeof window !== 'undefined' && typeof localStorage !== 'undefined';

export function setAccessToken(token: string | null) {
  if (!hasStorage()) return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
export function getAccessToken(): string | null {
  return hasStorage() ? localStorage.getItem(TOKEN_KEY) : null;
}
export function setRefreshToken(token: string | null) {
  if (!hasStorage()) return;
  if (token) localStorage.setItem(REFRESH_TOKEN_KEY, token);
  else localStorage.removeItem(REFRESH_TOKEN_KEY);
}
export function getRefreshToken(): string | null {
  return hasStorage() ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;
}

/** Erro padrão para recursos do layout que o backend ainda não oferece. */
export class NotAvailableError extends Error {
  constructor(feature: string) {
    super(`${feature} ainda não está disponível.`);
    this.name = 'NotAvailableError';
  }
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // A API NestJS pode devolver "message" como lista (erros de validação)
    const data = error?.response?.data;
    if (data && Array.isArray(data.message)) data.message = data.message.join('. ');

    const original = error.config;
    const status = error?.response?.status;
    if (!original || original._retry || original.url?.includes('/auth/')) {
      return Promise.reject(error);
    }

    if (status === 401) {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        setAccessToken(null);
        setRefreshToken(null);
        return Promise.reject(error);
      }
      original._retry = true;
      try {
        refreshPromise =
          refreshPromise ||
          axios
            .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
            .then((res) => {
              const nextAccess = res.data?.accessToken || null;
              setAccessToken(nextAccess);
              if (res.data?.refreshToken) setRefreshToken(res.data.refreshToken);
              return nextAccess;
            })
            .finally(() => { refreshPromise = null; });
        const nextAccessToken = await refreshPromise;
        if (nextAccessToken) {
          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${nextAccessToken}`;
          return api(original);
        }
      } catch (refreshError) {
        setAccessToken(null);
        setRefreshToken(null);
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);
