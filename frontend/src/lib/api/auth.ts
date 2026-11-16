import axios from 'axios';
import { api, setAccessToken, setRefreshToken, getAccessToken } from './api';
import type { AuthResponse, MeResponse } from './types';

function storeTokens(data: Partial<AuthResponse>) {
  if (data.accessToken) setAccessToken(data.accessToken);
  if (data.refreshToken) setRefreshToken(data.refreshToken);
}

export async function register(email: string, password: string, displayName?: string) {
  const { data } = await api.post<{ message: string }>('/auth/register', {
    email,
    password,
    displayName: displayName?.trim() || email.split('@')[0],
    consentTerms: true,
    consentPrivacy: true,
  });
  return data;
}

export async function registerWithName(email: string, password: string, displayName?: string) {
  return register(email, password, displayName);
}

export async function login(email: string, password: string) {
  try {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    storeTokens(data);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && !error.response) {
      throw new Error('Backend indisponível ou recusando conexão.');
    }
    throw error;
  }
}

export function logout() {
  const accessToken = getAccessToken();
  // Invalida o refresh token no servidor (melhor esforço)
  if (accessToken) {
    api.post('/auth/logout', null, { headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => {});
  }
  setAccessToken(null);
  setRefreshToken(null);
}

export async function me() {
  const { data } = await api.get<MeResponse>('/users/me');
  return data;
}
