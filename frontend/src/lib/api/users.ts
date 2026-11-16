import { api } from './api';
import { mediaUrl } from './media';
import type { MeResponse, UpdateProfileRequest } from './types';

function normalize<T extends { avatarUrl: string | null }>(data: T): T {
  return { ...data, avatarUrl: data.avatarUrl ? mediaUrl(data.avatarUrl) : null };
}

export async function getCurrentProfile() {
  const { data } = await api.get<MeResponse>('/users/me');
  return normalize(data);
}

export async function updateCurrentUser(payload: UpdateProfileRequest) {
  const body: Record<string, unknown> = {};
  if (payload.displayName) body.displayName = payload.displayName;
  if (payload.bio) body.bio = payload.bio;
  const { data } = await api.put<MeResponse>('/users/me/profile', body);
  return normalize(data);
}

export const AVATAR_MAX_MB = 5;
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** Envia a foto de perfil (a API recorta em 400×400 e converte para WebP) e devolve o perfil atualizado */
export async function uploadCurrentUserAvatar(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<MeResponse>('/users/me/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return normalize(data);
}

export async function removeCurrentUserAvatar() {
  const { data } = await api.delete<MeResponse>('/users/me/avatar');
  return normalize(data);
}

export async function getCurrentUser() {
  return getCurrentProfile();
}
