'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Article, User } from '../types';
import type { BackendArticle } from '../lib/api/articles';
import { listPublicArticles, listMyFavorites, toggleArticleLike, type FavoriteItem } from '../lib/api/articles';
import { login as apiLogin, me as apiMe, logout as apiLogout } from '../lib/api/auth';
import { getAccessToken } from '../lib/api/api';
import { backendToUiArticle } from '../lib/mapping';

type Setter<T> = React.Dispatch<React.SetStateAction<T>>;

interface SiteState {
  articles: Article[];
  setArticles: Setter<Article[]>;
  user: User | null;
  setUser: (u: User | null) => void;
  /** true depois de verificar o token salvo (evita "piscar" a tela de acesso) */
  authReady: boolean;
  /** true logo após o usuário clicar em sair (páginas protegidas vão para a home, não para o login) */
  justLoggedOut: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  /** Artigos favoritados pelo usuário logado (vindos da API) */
  favorites: FavoriteItem[];
  isFavorite: (articleId: string | number) => boolean;
  /** Favorita/desfavorita e atualiza o contador do artigo; devolve o novo estado */
  toggleFavorite: (articleId: string | number) => Promise<{ liked: boolean; likeCount: number }>;
  /** Avisos rápidos no canto da tela */
  notify: (message: string, tone?: 'success' | 'error' | 'info') => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
}

export interface Toast { id: number; message: string; tone: 'success' | 'error' | 'info' }

const SiteContext = createContext<SiteState | null>(null);

function toUser(me: Awaited<ReturnType<typeof apiMe>>): User {
  const isAdmin = (me.roles || []).includes('ROLE_ADMIN') || (me.roles || []).includes('ADMIN');
  return {
    id: String(me.id),
    name: me.displayName || (isAdmin ? 'Admin' : 'Leitor'),
    email: me.email,
    role: isAdmin ? 'ADMIN' : 'USER',
    avatar: me.avatarUrl || undefined,
    createdAt: me.createdAt,
  };
}

export function SiteProvider({ initialArticles, children }: { initialArticles: BackendArticle[]; children: React.ReactNode }) {
  const [articles, setArticles] = useState<Article[]>(() => initialArticles.map(backendToUiArticle));
  const [user, setUserState] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3500);
  }, []);

  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem('trsf_current_user_v1', JSON.stringify(u));
      else localStorage.removeItem('trsf_current_user_v1');
    } catch { /* armazenamento indisponível */ }
  }, []);

  // Restaura a sessão a partir do token salvo
  useEffect(() => {
    (async () => {
      if (!getAccessToken()) {
        setUser(null);
        setAuthReady(true);
        return;
      }
      try {
        setUser(toUser(await apiMe()));
      } catch {
        apiLogout();
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    })();
  }, [setUser]);

  // Sincroniza a lista com o backend (o servidor já entregou uma versão em cache)
  useEffect(() => {
    listPublicArticles({ page: 0, size: 50 })
      .then((page) => setArticles(page.content.map(backendToUiArticle)))
      .catch((e) => console.error('Falha ao carregar artigos do backend:', e));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await apiLogin(email, password);
    setJustLoggedOut(false);
    setUser(toUser(await apiMe()));
  }, [setUser]);

  const logout = useCallback(() => {
    apiLogout();
    setJustLoggedOut(true);
    setUser(null);
  }, [setUser]);

  // Favoritos do usuário: carregados ao entrar, limpos ao sair
  const userId = user?.id;
  useEffect(() => {
    if (!userId) { setFavorites([]); return; }
    listMyFavorites().then((r) => setFavorites(r.items)).catch(() => setFavorites([]));
  }, [userId]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => String(f.id))), [favorites]);
  const isFavorite = useCallback((id: string | number) => favoriteIds.has(String(id)), [favoriteIds]);

  const toggleFavorite = useCallback(async (id: string | number) => {
    const r = await toggleArticleLike(id);
    const count = (n: number) => Array.from({ length: n }, (_, i) => `like-${i}`);
    setArticles((prev) => prev.map((a) => (a.id === String(id) ? { ...a, likes: count(r.likeCount) } : a)));
    if (r.liked) {
      const a = articles.find((x) => x.id === String(id));
      setFavorites((f) => [{ id: Number(id), slug: a?.slug ?? '', title: a?.title ?? '', excerpt: a?.subtitle ?? null, coverUrl: a?.coverImage ?? null, categories: a?.categories ?? [], likedAt: new Date().toISOString() }, ...f.filter((x) => String(x.id) !== String(id))]);
    } else {
      setFavorites((f) => f.filter((x) => String(x.id) !== String(id)));
    }
    return r;
  }, [articles]);

  const value = useMemo(
    () => ({ articles, setArticles, user, setUser, authReady, justLoggedOut, login, logout, favorites, isFavorite, toggleFavorite, notify, toasts, dismissToast }),
    [articles, user, setUser, authReady, justLoggedOut, login, logout, favorites, isFavorite, toggleFavorite, notify, toasts, dismissToast],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite precisa estar dentro de <SiteProvider>');
  return ctx;
}
