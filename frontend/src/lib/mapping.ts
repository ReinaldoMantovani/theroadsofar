import type { BackendArticle } from './api/articles';
import type { Article, Category, ContentBlock } from '../types';
import { mediaUrl } from './api/media';
import { sanitizeHtml, htmlToPlainText } from '../utils/htmlSanitizer';

const DEFAULT_COVER = '/images/investigation-atmosphere.webp';
const KNOWN_CATEGORIES: Category[] = ['Contos', 'Lendas Urbanas', 'Cinema', 'Relatos Reais', 'Análises', 'Livros'];

function textToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** "lendas urbanas" → "Lendas Urbanas" (o menu filtra pelo nome exato) */
function normalizeCategory(raw?: string): Category {
  if (!raw) return 'Contos';
  const found = KNOWN_CATEGORIES.find((c) => c.toLowerCase() === raw.trim().toLowerCase());
  return (found || raw.trim()) as Category;
}

/** No servidor não há DOMParser: sanitiza só no navegador. */
const canUseDom = typeof window !== 'undefined' && typeof DOMParser !== 'undefined';

function estimateReadTime(html: string): number {
  const text = canUseDom ? htmlToPlainText(html) : html.replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

/** Só aceita link de compra http(s) — nada de javascript: ou caminhos estranhos */
function safeExternalUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url.trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : undefined;
  } catch { return undefined; }
}

/** Converte o artigo da API NestJS para o formato do layout */
export function backendToUiArticle(a: BackendArticle): Article {
  const source = a.contentHtml || '';
  const html = /<[^>]+>/.test(source) ? source : textToHtml(source);
  const content = canUseDom ? sanitizeHtml(html) : html;

  const blocks: ContentBlock[] = [{ id: 'content', type: 'text', value: content }];

  return {
    id: String(a.id),
    title: a.title,
    subtitle: a.excerpt || '',
    slug: a.slug,
    blocks,
    coverImage: mediaUrl(a.coverUrl) || DEFAULT_COVER,
    category: normalizeCategory(a.categories?.[0]),
    status: a.status === 'PUBLISHED' ? 'publicado' : a.status === 'ARCHIVED' ? 'arquivado' : 'rascunho',
    authorName: a.authorName || 'The Road So Far',
    createdAt: a.publishedAt || a.createdAt || new Date().toISOString(),
    updatedAt: a.updatedAt || undefined,
    readTime: a.readTimeMinutes || estimateReadTime(content),
    featured: !!a.featured,
    views: a.viewCount || 0,
    shares: a.shareCount || 0,
    tone: 'misterioso',
    tags: a.tags || [],
    categories: a.categories || [],
    isBook: (a.categories || []).some((c) => c.trim().toLowerCase() === 'livros'),
    // A API guarda só o total de favoritos; o layout conta o tamanho da lista
    likes: Array.from({ length: a.likeCount || 0 }, (_, i) => `like-${i}`),
    comments: (a.comments || []).map((c) => ({
      id: c.id,
      userId: c.userId,
      userName: c.userName,
      userAvatarUrl: c.userAvatarUrl ? mediaUrl(c.userAvatarUrl) : undefined,
      text: c.text,
      createdAt: c.createdAt,
      likeCount: c.likeCount ?? 0,
      likedByMe: !!c.likedByMe,
    })),
    buyUrl: safeExternalUrl(a.purchaseUrl),
    classificationLevel: 'publico',
    dossierSummary: '',
    censoredSegments: [],
    attachments: [],
    timeline: [],
    evidences: [],
    occultConnections: [],
    inspirations: [],
    relatedArticles: [],
  };
}
