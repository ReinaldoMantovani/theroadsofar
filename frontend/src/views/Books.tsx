'use client';
import React from 'react';
import { Link } from '../lib/router';
import { BookOpen, ShoppingCart } from 'lucide-react';
import { Article } from '../types';

interface BookItem {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  summary: string;
  analysisSlug?: string;
  buyLink?: string;
}

export const Books: React.FC<{ articles: Article[] }> = ({ articles }) => {
  // first, use any articles already marked as 'Livros'
  const bookArticles = articles.filter(a => a.isBook);

  // fallback static books (kept for books without article yet)
  const fallback: BookItem[] = [
    { id: 'bk-1', title: 'Sombras na Estrada', author: 'V. Narrador', coverImage: '/covers/shadows.jpg', summary: 'Um compêndio de contos que exploram memórias e caminhos interrompidos.', analysisSlug: 'sombra-na-estrada-analise', buyLink: 'https://exemplo.com/comprar/sombras' },
    { id: 'bk-2', title: 'Noite sem Nome', author: 'A. Leitor', coverImage: '/covers/night.jpg', summary: 'Romance psicológico que desenha a derrocada de um narrador sem memória.', analysisSlug: 'noite-sem-nome-analise', buyLink: 'https://exemplo.com/comprar/noite' }
  ];

  const renderSummary = (a: Article) => a.subtitle || (a.blocks && a.blocks.length ? String(a.blocks[0].value).slice(0, 140) : '');

  return (
    <div className="min-h-screen py-24">
      <div className="container mx-auto px-6 md:px-10 max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-serif font-bold italic text-oldpaper">Livros — Dicas de Leitura</h1>
          <p className="text-zinc-500 mt-2">Seleção de capas e resumos; clique em "Análise" para ler a análise crítica ou em "Comprar" para ir à loja.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookArticles.map(a => (
            <div key={a.id} className="bg-zinc-900 border border-white/5 rounded-xl overflow-hidden shadow-lg flex flex-col">
              <div className="h-64 bg-zinc-800 overflow-hidden relative">
                <img src={a.coverImage} alt={a.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg md:text-xl font-serif font-bold italic text-oldpaper">{a.title}</h3>
                <p className="text-zinc-400 text-sm mt-1">por {a.authorName || 'Autor'}</p>
                <p className="text-zinc-500 text-sm mt-4 line-clamp-4">{renderSummary(a)}</p>

                <div className="mt-auto pt-6 flex items-center justify-center gap-3">
                  <Link to={`/artigo/${a.slug}`} className="flex items-center gap-2 px-4 py-2 bg-blood text-white rounded-lg hover:bg-rust transition-all">
                    <BookOpen size={16} /> Análise
                  </Link>
                  {a.buyUrl && (
                    <a href={a.buyUrl} target="_blank" rel="noopener noreferrer sponsored" title="Abre a loja em uma nova aba"
                      className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg font-semibold hover:bg-oldpaper transition-all">
                      <ShoppingCart size={16} /> Comprar
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}

           {fallback.map(book => {
          //   const linked = articles.find(ar => ar.slug === book.analysisSlug);
          //   return (
          //     <div key={book.id} className="bg-zinc-900 border border-white/5 rounded-xl overflow-hidden shadow-lg">
          //       <div className="h-64 bg-zinc-800 overflow-hidden relative">
          //         <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
          //       </div>
          //       <div className="p-6">
          //         <h3 className="text-lg md:text-xl font-serif font-bold italic text-oldpaper">{book.title}</h3>
          //         <p className="text-zinc-400 text-sm mt-1">por {book.author}</p>
          //         <p className="text-zinc-500 text-sm mt-4 line-clamp-4">{book.summary}</p>

          //         <div className="mt-6 flex items-center gap-3">
          //           {linked ? (
          //             <Link to={`/artigo/${linked.slug}`} className="flex items-center gap-2 px-4 py-2 bg-blood text-white rounded-lg hover:bg-rust transition-all">
          //               <BookOpen size={16} /> Análise
          //             </Link>
          //           ) : (
          //             <button onClick={() => window.alert('Análise não disponível ainda.')} className="flex items-center gap-2 px-4 py-2 bg-blood text-white rounded-lg hover:bg-rust transition-all">
          //               <BookOpen size={16} /> Análise
          //             </button>
          //           )}

          //           {book.buyLink && (
          //             <a href={book.buyLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-oldpaper rounded-lg hover:border-blood transition-all">
          //               <ShoppingCart size={16} /> Comprar
          //             </a>
          //           )}
          //         </div>
          //       </div>
          //     </div>
          //   );
            return null;
          })}
        </div>

        {/* Artigos Semelhantes - Pesadelos Relacionados */}
        {(() => {
          // Encontrar artigos publicados de outras categorias como "relacionados"
          const relatedArticles = articles
            .filter(a => a.status === 'publicado')
            .filter(a => a.category !== 'Livros') // Excluir Livros
            .sort((a, b) => {
              // Priorizar destaque, depois por data
              if (a.featured && !b.featured) return -1;
              if (!a.featured && b.featured) return 1;
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            })
            .slice(0, 4);

          if (relatedArticles.length === 0) return null;

          return (
            <div className="mt-20 md:mt-32 pt-16 md:pt-24 border-t border-white/5">
              <h2 className="text-4xl md:text-5xl font-serif font-bold italic text-oldpaper mb-8 md:mb-12">Pesadelos <span className="text-blood">Para Explorar</span></h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                {relatedArticles.map(a => (
                  <Link 
                    key={a.id} 
                    to={`/artigo/${a.slug}`}
                    className="group bg-zinc-900 border border-white/5 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg hover:border-blood/30 transition-all hover:shadow-xl hover:shadow-blood/10"
                  >
                    <div className="aspect-video bg-zinc-800 overflow-hidden relative">
                      <img 
                        src={a.coverImage} 
                        alt={a.title} 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4 md:p-6 space-y-3 md:space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-blood/20 text-blood px-2 md:px-3 py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest">{a.category}</span>
                        {a.featured && <span className="bg-rust/20 text-rust px-2 md:px-3 py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest">Destaque</span>}
                      </div>
                      <h4 className="text-sm md:text-base font-serif font-bold italic text-oldpaper group-hover:text-blood transition-colors line-clamp-2 leading-tight">{a.title}</h4>
                      <p className="text-zinc-500 text-[10px] md:text-xs line-clamp-2">{a.subtitle || (a.blocks && a.blocks.length ? String(a.blocks[0].value).slice(0, 80) : '')}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <span className="text-[8px] md:text-[9px] font-black uppercase text-zinc-600">{a.readTime} min</span>
                        <span className="text-[8px] md:text-[9px] font-black uppercase text-zinc-600">{a.views} views</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default Books;
