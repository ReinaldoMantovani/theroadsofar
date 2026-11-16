import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { ArticleRoute } from '../../../components/routes';
import { fetchArticleMeta } from '../../../lib/server/fetchArticles';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await fetchArticleMeta(params.slug);
  if (!a || (a as { redirectTo?: string }).redirectTo) return { title: 'Dossiê não encontrado' };
  const description = a.seoDescription || a.excerpt || undefined;
  return {
    title: a.seoTitle || a.title,
    description,
    alternates: { canonical: `/artigo/${a.slug}` },
    openGraph: {
      type: 'article',
      title: a.seoTitle || a.title,
      description,
      images: a.coverUrl ? [a.coverUrl] : ['/images/investigation-atmosphere.webp'],
      publishedTime: a.publishedAt || undefined,
      tags: a.tags,
    },
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  // Slug antigo (artigo renomeado no estúdio): redireciona 308 para o endereço atual
  const a = (await fetchArticleMeta(params.slug)) as { redirectTo?: string } | null;
  if (a?.redirectTo) {
    // Confirma sem cache: se o artigo voltou a usar este slug, não redireciona (evita laço)
    const fresh = (await fetchArticleMeta(params.slug, true)) as { redirectTo?: string } | null;
    if (fresh?.redirectTo) permanentRedirect(`/artigo/${encodeURIComponent(fresh.redirectTo)}`);
  }
  return <ArticleRoute />;
}
