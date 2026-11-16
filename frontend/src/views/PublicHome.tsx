'use client';
import React, { useMemo } from 'react';
import { Link } from '../lib/router';
import { Article } from '../types';
import { Eye, Share2, MapPin, Sparkles, ShoppingCart } from 'lucide-react';

const classificationStyle: Record<string, string> = {
  publico: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
  restrito: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
  confidencial: 'bg-blood/10 text-blood border-blood/30',
  oculto: 'bg-purple-500/10 text-purple-300 border-purple-400/20',
};

export const PublicHome = ({ articles, selectedCategory }: { articles: Article[]; selectedCategory: string | null }) => {
  const filtered = useMemo(() => {
    const base = selectedCategory ? articles.filter(a => a.category === selectedCategory) : articles;
    return [...base].sort((a, b) => Number(b.featured) - Number(a.featured) || (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [articles, selectedCategory]);

  const featured = filtered.find(a => a.featured) || filtered[0];
  const list = featured ? filtered.filter(a => a.id !== featured.id) : filtered;

  return (
    <div className="space-y-16 pb-24">
      {featured && (
        <section className="relative min-h-[70vh] rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-950">
          <img src={featured.coverImage} className="absolute inset-0 w-full h-full object-cover opacity-30" alt={featured.title} />
          <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/40" />
          <div className="relative z-10 p-8 md:p-14 max-w-4xl min-h-[70vh] flex flex-col justify-end gap-6">
            <span className={`inline-flex w-fit px-4 py-2 rounded-full border text-[10px] uppercase tracking-[0.35em] font-black ${classificationStyle[featured.classificationLevel] || classificationStyle.publico}`}>{featured.readerAccess?.label || 'Arquivo Público'}</span>
            <div className="flex flex-wrap gap-3 items-center text-[10px] uppercase tracking-[0.25em] font-black text-zinc-500">
              <span>{featured.category}</span>
              {featured.locationName && <span className="inline-flex items-center gap-2"><MapPin size={12}/> {featured.locationName}</span>}
              <span className="inline-flex items-center gap-2"><Eye size={12}/>{featured.views}</span>
              <span className="inline-flex items-center gap-2"><Share2 size={12}/>{featured.shares}</span>
            </div>
            <div>
              <h1 className="text-4xl md:text-7xl font-serif font-bold italic text-oldpaper uppercase tracking-tighter leading-none">{featured.title}</h1>
              <p className="mt-4 text-lg md:text-2xl italic text-zinc-300 max-w-3xl">{featured.subtitle}</p>
            </div>
            {featured.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {featured.tags.slice(0, 5).map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.2em] text-zinc-300">#{tag}</span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-4 pt-2">
              <Link to={`/artigo/${featured.slug}`} className="px-6 py-4 bg-blood text-white rounded-2xl font-black uppercase tracking-[0.25em] text-xs">Abrir Dossiê</Link>
              {featured.isBook
                ? featured.buyUrl && <a href={featured.buyUrl} target="_blank" rel="noopener noreferrer sponsored" className="px-6 py-4 bg-white/5 border border-white/10 text-oldpaper rounded-2xl font-black uppercase tracking-[0.25em] text-xs inline-flex items-center gap-2 hover:border-blood/40"><ShoppingCart size={14}/>Comprar o livro</a>
                : <Link to="/mapa" className="px-6 py-4 bg-white/5 border border-white/10 text-oldpaper rounded-2xl font-black uppercase tracking-[0.25em] text-xs inline-flex items-center gap-2"><Sparkles size={14}/>Mapa do Sobrenatural</Link>}
            </div>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {list.map(article => (
          <article key={article.id} className="group rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-950 hover:border-blood/30 transition-all">
            <Link to={`/artigo/${article.slug}`} className="block">
              <div className="relative h-64 overflow-hidden">
                <img src={article.coverImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" alt={article.title} />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-void/90" />
                <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-3">
                  <span className={`px-3 py-2 rounded-full border text-[9px] uppercase tracking-[0.25em] font-black ${classificationStyle[article.classificationLevel] || classificationStyle.publico}`}>{article.readerAccess?.label || article.classificationLevel}</span>
                  <span className="px-3 py-2 rounded-full bg-white/5 border border-white/10 text-[9px] uppercase tracking-[0.25em] font-black text-zinc-300">{article.category}</span>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.25em] font-black text-zinc-500">
                  {article.locationName && <span className="inline-flex items-center gap-2"><MapPin size={12}/>{article.locationName}</span>}
                  <span className="inline-flex items-center gap-2"><Eye size={12}/>{article.views}</span>
                  <span className="inline-flex items-center gap-2"><Share2 size={12}/>{article.shares}</span>
                </div>
                <h3 className="text-2xl font-serif font-bold italic text-oldpaper leading-tight group-hover:text-blood transition-colors">{article.title}</h3>
                <p className="text-zinc-400 line-clamp-3">{article.subtitle}</p>
                {article.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {article.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] uppercase tracking-[0.2em] text-zinc-400">#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
};
