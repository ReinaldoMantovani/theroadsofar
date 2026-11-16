import { API_ORIGIN } from './api';

/** Resolve URLs de upload (relativas a /uploads) para a origem da API. */
export function mediaUrl(value?: string | null): string {
  if (!value) return '';
  if (value.startsWith('/uploads/')) return `${API_ORIGIN}${value}`;
  return value;
}
