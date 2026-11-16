import { api, NotAvailableError, getAccessToken } from './api';
import { mediaUrl } from './media';
import type { NestArticle, NestComment, Paginated, CommentDto } from './types';
import type { EvidenceItem, MapCasePoint } from '../../types';

/** Artigo + comentários aprovados (o layout espera os dois juntos) */
export type BackendArticle = NestArticle & { comments?: CommentDto[] };

export function toCommentDto(c: NestComment): CommentDto {
  return {
    id: String(c.id),
    userId: String(c.authorId ?? ''),
    userName: c.authorName || 'Visitante',
    userAvatarUrl: c.authorAvatarUrl ? mediaUrl(c.authorAvatarUrl) : null,
    text: c.content,
    createdAt: c.createdAt,
    likeCount: c.likeCount ?? 0,
    likedByMe: false,
  };
}

export async function listPublicArticles(params?: { page?: number; size?: number; q?: string; category?: string; tag?: string }) {
  const { data } = await api.get<Paginated<NestArticle>>('/articles', {
    params: {
      page: (params?.page ?? 0) + 1, // o layout conta páginas a partir de 0; a API, a partir de 1
      limit: Math.min(params?.size ?? 50, 50),
      q: params?.q,
      category: params?.category,
      tag: params?.tag,
    },
  });
  return { content: data.items as BackendArticle[], total: data.total };
}

/** Comentários aprovados + quais deles o usuário logado já curtiu */
export async function listArticleComments(articleId: string | number) {
  const [{ data }, mine] = await Promise.all([
    api.get<Paginated<NestComment>>(`/comments/article/${articleId}`, { params: { limit: 100 } }),
    getAccessToken()
      ? api.get<{ commentIds: number[] }>(`/comments/article/${articleId}/my-likes`).then((r) => new Set(r.data.commentIds.map(String))).catch(() => new Set<string>())
      : Promise.resolve(new Set<string>()),
  ]);
  return data.items.map((c) => ({ ...toCommentDto(c), likedByMe: mine.has(String(c.id)) }));
}

export async function getPublicArticleBySlug(slug: string): Promise<BackendArticle> {
  const { data } = await api.get<NestArticle & { redirectTo?: string }>(`/articles/${encodeURIComponent(slug)}`);
  if (data.redirectTo) throw Object.assign(new Error('Artigo mudou de endereço'), { redirectTo: data.redirectTo });
  const comments = await listArticleComments(data.id).catch(() => []);
  return { ...data, comments };
}

/** A API conta a visualização ao abrir o artigo (GET /articles/:slug). */
export async function registerArticleView(slug: string) {
  return getPublicArticleBySlug(slug);
}

export async function registerArticleShare(article: BackendArticle | { id: string | number }) {
  await api.post(`/articles/${article.id}/share`);
}

/** Favoritar / desfavoritar (exige login) */
export async function toggleArticleLike(id: string | number) {
  const { data } = await api.post<{ liked: boolean; likeCount: number }>(`/articles/${id}/like`);
  return data;
}

export interface FavoriteItem { id: number; slug: string; title: string; excerpt: string | null; coverUrl: string | null; categories: string[]; likedAt: string }

export async function listMyFavorites() {
  const { data } = await api.get<{ articleIds: number[]; items: FavoriteItem[] }>('/users/me/likes');
  return { ...data, items: data.items.map((i) => ({ ...i, coverUrl: i.coverUrl ? mediaUrl(i.coverUrl) : null })) };
}

export async function addArticleComment(id: string | number, text: string) {
  await api.post(`/comments/article/${id}`, { content: text });
  return listArticleComments(id);
}

/** Curtir / descurtir comentário (exige login) */
export async function toggleCommentLike(commentId: string | number) {
  const { data } = await api.post<{ liked: boolean; likeCount: number }>(`/comments/${commentId}/like`);
  return data;
}

/**
 * Arquivo de Casos: a API ainda não tem coordenadas/evidências, então todos os
 * artigos publicados aparecem como casos (local e evidências ficam vazios).
 */
export async function listMapCases(): Promise<MapCasePoint[]> {
  const { content } = await listPublicArticles({ page: 0, size: 50 });
  // Livros não são casos: ficam fora do mapa
  return content.filter((a) => !(a.categories || []).some((c) => c.trim().toLowerCase() === 'livros')).map((a) => ({
    articleId: Number(a.id),
    slug: a.slug,
    title: a.title,
    locationName: '',
    classificationLevel: 'publico',
    category: a.categories?.[0] || 'Contos',
    coverImageUrl: a.coverUrl,
    subtitle: a.excerpt,
    dossierSummary: a.excerpt,
    evidenceCount: 0,
    timelineCount: 0,
  }));
}

/** Relato de leitor: vai para moderação no estúdio (nada é publicado automaticamente). */
export async function submitReaderReport(payload: {
  title: string; summary?: string; narrative: string; locationName?: string; region?: string; phenomenonType?: string; anonymousReport?: boolean;
}) {
  const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== '' && v !== undefined && v !== null));
  const { data } = await api.post<{ id: number; status: string }>('/reports', clean);
  return data;
}

export async function saveArticleBoard(_id: string | number, _evidences: EvidenceItem[]): Promise<BackendArticle> {
  throw new NotAvailableError('Salvar o quadro de evidências');
}
