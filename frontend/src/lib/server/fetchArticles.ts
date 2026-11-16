import 'server-only';
import type { BackendArticle } from '../api/articles';
import type { NestArticle, Paginated } from '../api/types';

const API = (process.env.NEXT_PUBLIC_API_URL || 'https://api.theroadsofar.com.br/api/v1').replace(/\/$/, '');

/** Lista inicial renderizada no servidor (bom para SEO); o navegador atualiza depois. */
export async function fetchInitialArticles(): Promise<BackendArticle[]> {
  try {
    const res = await fetch(`${API}/articles?limit=50`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = (await res.json()) as Paginated<NestArticle>;
    return data.items ?? [];
  } catch {
    return []; // API fora do ar: a página abre e o navegador tenta de novo
  }
}

/** fresh=true ignora o cache (usado para confirmar redirecionamentos e evitar laços após renomear de volta) */
export async function fetchArticleMeta(slug: string, fresh = false): Promise<NestArticle | null> {
  try {
    const url = `${API}/articles/${encodeURIComponent(slug)}`;
    const res = await fetch(url, fresh ? { cache: 'no-store' } : { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as NestArticle;
  } catch {
    return null;
  }
}
