'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Link, Navigate } from '../lib/router';
import { ArrowLeft, Calendar, Heart, MessageCircle, Share2, Lock, MapPin, MoonStar, Volume2, VolumeX, FileWarning, Sparkles, ShoppingCart } from 'lucide-react';
import { Article, User } from '../types';
import { addArticleComment, getPublicArticleBySlug, registerArticleShare, toggleCommentLike } from '../lib/api/articles';
import { useSite } from '../components/SiteContext';
import { backendToUiArticle } from '../lib/mapping';
import { sanitizeHtml } from '../utils/htmlSanitizer';
import '../styles/trsf-content.css';
import { examineEvidence } from '../lib/api/investigation';

const classificationStyle: Record<string, string> = {
  publico: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
  restrito: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
  confidencial: 'bg-blood/10 text-blood border-blood/30',
  oculto: 'bg-purple-500/10 text-purple-300 border-purple-400/20',
};

export const ArticleDetail = ({ articles, setArticles, user }: { articles: Article[]; setArticles: any; user: User | null }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const cachedArticle = articles.find(a => a.slug === slug);
  const [article, setArticle] = useState<Article | null>(cachedArticle || null);
  const [loading, setLoading] = useState<boolean>(!cachedArticle);
  const [commentText, setCommentText] = useState('');
  const [ritualMode, setRitualMode] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isFavorite, toggleFavorite, notify } = useSite();
  const [likeBusy, setLikeBusy] = useState(false);
  const [commentBusy, setCommentBusy] = useState<string | null>(null);
  const apiMessage = (e: unknown, fallback: string) => {
    const r = (e as { response?: { status?: number; data?: { message?: string | string[] } } }).response;
    if (r?.status === 401) return 'Sua sessão expirou. Entre novamente para continuar.';
    if (r?.status === 429) return 'Muitas ações seguidas. Aguarde um instante.';
    const m = r?.data?.message;
    return (Array.isArray(m) ? m.join('; ') : m) || fallback;
  };

  useEffect(() => {
    if (!slug) return;
    const existing = articles.find(a => a.slug === slug);
    if (existing) {
      setArticle(existing);
      setLoading(false);
    } else {
      setLoading(true);
    }
    getPublicArticleBySlug(slug)
      .then((backend) => {
        const mapped = backendToUiArticle(backend);
        setArticle(mapped);
        setArticles((prev: Article[]) => (prev.some(a => a.slug === mapped.slug) ? prev.map(a => a.slug === mapped.slug ? mapped : a) : [mapped, ...prev]));
      })
      .catch((e: { redirectTo?: string }) => {
        if (e?.redirectTo) { window.location.replace(`/artigo/${encodeURIComponent(e.redirectTo)}`); return; }
        setArticle(null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (audioEnabled && article?.ambientAudioUrl) {
      audioRef.current.volume = 0.25;
      audioRef.current.play().catch(() => setAudioEnabled(false));
    } else {
      audioRef.current.pause();
    }
  }, [audioEnabled, article?.ambientAudioUrl]);

  // Trechos censurados dos blocos do estúdio: clique revela (quando o editor permitiu)
  const revealCensored = (e: React.MouseEvent<HTMLElement>) => {
    const el = (e.target as HTMLElement).closest('.trsf-censored[data-reveal="click"]');
    if (el) el.classList.toggle('is-revealed');
  };
  const sanitizedHtml = useMemo(() => sanitizeHtml(article?.blocks?.[0]?.value || ''), [article?.blocks]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-zinc-500">Carregando dossiê...</div>;
  if (!article) return <Navigate to="/" />;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-void">
          <img src={article.coverImage} className="w-full h-full object-cover grayscale opacity-20 blur-sm" alt={article.title} />
          <div className="absolute inset-0 bg-gradient-to-b from-void/90 via-void/80 to-void" />
        </div>
        <div className="relative z-10 max-w-xl w-full bg-zinc-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-10 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-blood/20 border border-blood/40 flex items-center justify-center"><Lock className="text-blood" /></div>
          <h2 className="text-4xl font-serif font-bold italic text-oldpaper">Acesso Necessário</h2>
          <p className="text-zinc-400">Este arquivo está disponível para leitores autenticados. Entre para abrir o dossiê e acessar evidências, linha do tempo e conexões ocultas.</p>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500 font-black mb-2">Classificação</p>
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[11px] uppercase tracking-[0.25em] font-black ${classificationStyle[article.classificationLevel] || classificationStyle.publico}`}>{article.readerAccess?.label || 'Arquivo Público'}</span>
          </div>
          <button onClick={() => { localStorage.setItem('trsf_previous_path', `/artigo/${slug}`); navigate('/login'); }} className="w-full py-4 bg-blood text-white rounded-2xl font-black uppercase tracking-[0.25em]">Entrar para Ler</button>
          <button onClick={() => navigate('/')} className="w-full py-4 bg-white/5 border border-white/10 text-oldpaper rounded-2xl font-black uppercase tracking-[0.25em]">Voltar</button>
        </div>
      </div>
    );
  }

  const favorited = isFavorite(article.id);
  const handleLike = async () => {
    if (likeBusy) return;
    setLikeBusy(true);
    try {
      const r = await toggleFavorite(article.id);
      setArticle((prev) => (prev ? { ...prev, likes: Array.from({ length: r.likeCount }, (_, i) => `like-${i}`) } : prev));
      notify(r.liked ? 'Artigo adicionado aos favoritos' : 'Artigo removido dos favoritos', r.liked ? 'success' : 'info');
    } catch (e) {
      notify(apiMessage(e, 'Não foi possível favoritar agora.'), 'error');
    } finally { setLikeBusy(false); }
  };

  const handleShare = async () => {
    try {
      await registerArticleShare(article);
      const mapped = { ...article, shares: article.shares + 1 };
      setArticle(mapped);
      setArticles((prev: Article[]) => prev.map(a => a.id === article.id ? mapped : a));
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.subtitle || article.title, url });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        alert('Link copiado com sucesso.');
      } else {
        window.prompt('Copie o link do artigo:', url);
      }
    } catch (e) {
      console.error(e);
      alert('Não foi possível compartilhar o artigo.');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const comments = await addArticleComment(article.id, commentText.trim());
      const next = { ...article, comments: comments.map(c => ({ id: c.id, userId: String(c.userId), userName: c.userName, userAvatarUrl: c.userAvatarUrl || undefined, text: c.text, createdAt: c.createdAt, likeCount: c.likeCount, likedByMe: c.likedByMe })) };
      setArticle(next);
      setArticles((prev: Article[]) => prev.map(a => a.id === article.id ? next : a));
      setCommentText('');
      notify('Comentário publicado');
    } catch (e) {
      notify(apiMessage(e, 'Não foi possível registrar o comentário.'), 'error');
    }
  };

  const toggleComment = async (commentId: string) => {
    if (commentBusy) return;
    setCommentBusy(commentId);
    try {
      const r = await toggleCommentLike(commentId);
      const next = { ...article, comments: article.comments.map(c => (c.id === commentId ? { ...c, likeCount: r.likeCount, likedByMe: r.liked } : c)) };
      setArticle(next);
      setArticles((prev: Article[]) => prev.map(a => a.id === article.id ? next : a));
    } catch (e) {
      notify(apiMessage(e, 'Não foi possível curtir o comentário.'), 'error');
    } finally { setCommentBusy(null); }
  };

  return (
    <article className={`min-h-screen ${ritualMode ? 'bg-black' : ''}`}>
      {article.ambientAudioUrl && <audio ref={audioRef} loop src={article.ambientAudioUrl} />}
      <header className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-void">
          <img src={article.coverImage} className={`w-full h-full object-cover ${ritualMode ? 'opacity-20 scale-105' : 'opacity-30 grayscale'}`} alt={article.title} />
          <div className={`absolute inset-0 ${ritualMode ? 'bg-gradient-to-b from-black/90 via-black/60 to-black' : 'bg-gradient-to-b from-void/80 via-transparent to-void'}`} />
        </div>
        <div className="relative z-10 container mx-auto px-6 max-w-5xl text-center space-y-8 pb-16">
          <Link to="/" className="inline-flex items-center gap-3 text-zinc-400 hover:text-blood uppercase text-[10px] tracking-[0.3em] font-black"><ArrowLeft size={14}/>Voltar</Link>
          <div className="space-y-4">
            <span className={`inline-flex px-4 py-2 rounded-full border text-[10px] uppercase tracking-[0.35em] font-black ${classificationStyle[article.classificationLevel] || classificationStyle.publico}`}>{article.readerAccess?.label || 'Arquivo Público'}</span>
            <h1 className="text-4xl md:text-7xl font-serif font-bold italic text-oldpaper uppercase tracking-tighter">{article.title}</h1>
            <p className="text-zinc-300 text-lg md:text-2xl italic font-serif max-w-3xl mx-auto">{article.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.25em] font-black text-zinc-500">
            <span className="inline-flex items-center gap-2"><Calendar size={14}/>{new Date(article.createdAt).toLocaleDateString('pt-BR')}</span>
            {article.locationName && <span className="inline-flex items-center gap-2"><MapPin size={14}/>{article.locationName}</span>}
            {article.phenomenonType && <span>{article.phenomenonType}</span>}
            <span>{article.readTime} min</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => setRitualMode(v => !v)} className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-zinc-300 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em]"><MoonStar size={16}/>Modo Ritual</button>
            {article.ambientAudioUrl && <button onClick={() => setAudioEnabled(v => !v)} className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-zinc-300 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em]">{audioEnabled ? <VolumeX size={16}/> : <Volume2 size={16}/>}{audioEnabled ? 'Silenciar' : 'Som Ambiente'}</button>}
            <button onClick={handleLike} disabled={likeBusy} aria-pressed={favorited} title={favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              className={`px-4 py-3 rounded-2xl border inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] transition-all disabled:opacity-60 ${favorited ? 'bg-blood/15 border-blood/50 text-blood' : 'bg-white/5 border-white/10 text-zinc-300 hover:border-blood/40 hover:text-blood'}`}>
              <Heart size={16} className={favorited ? 'fill-current' : ''}/>{favorited ? 'Favoritado' : 'Favoritar'} · {article.likes.length}</button>
            <button onClick={handleShare} className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-zinc-300 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em]"><Share2 size={16}/>{article.shares}</button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 md:px-10 max-w-6xl grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-10 py-12">
        <div className="space-y-10 min-w-0">
          {(article.dossierSummary || article.censoredSegments.length > 0) && (
            <section className="bg-zinc-950 border border-blood/15 rounded-3xl p-8 space-y-6 shadow-2xl">
              <div className="flex items-center gap-3 text-blood"><FileWarning size={18}/><span className="text-xs font-black uppercase tracking-[0.35em]">Dossiê Interativo</span></div>
              {article.dossierSummary && <p className="text-zinc-300 leading-relaxed">{article.dossierSummary}</p>}
              {article.censoredSegments.length > 0 && (
                <div className="space-y-3">
                  {article.censoredSegments.map((segment, index) => (
                    <p key={index} className="bg-black/60 border border-white/5 rounded-2xl p-4 text-zinc-400 font-mono tracking-wide">████ {segment} ████</p>
                  ))}
                </div>
              )}
            </section>
          )}

          <section onClick={revealCensored} className="trsf-content rich-article-content prose prose-invert max-w-none prose-p:text-zinc-300 prose-p:leading-8 prose-headings:text-oldpaper prose-strong:text-oldpaper prose-a:text-blood" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />

          {article.attachments.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-2xl font-serif italic text-oldpaper">Anexos Recuperados</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {article.attachments.map((item, idx) => (
                  <a key={idx} href={item.url} target="_blank" rel="noreferrer" className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:border-blood/40 transition-all">
                    <p className="text-oldpaper font-bold">{item.label}</p>
                    <p className="text-zinc-500 text-sm uppercase tracking-widest mt-2">{item.kind || 'anexo'}</p>
                  </a>
                ))}
              </div>
            </section>
          )}

          {article.timeline.length > 0 && (
            <section className="space-y-5">
              <h3 className="text-2xl font-serif italic text-oldpaper">Linha do Tempo do Caso</h3>
              <div className="space-y-4 border-l border-blood/20 ml-2 pl-6">
                {article.timeline.map((item, idx) => (
                  <div key={idx} className="relative bg-white/5 border border-white/10 rounded-2xl p-5">
                    <span className="absolute -left-[31px] top-6 w-4 h-4 rounded-full bg-blood shadow-[0_0_15px_rgba(193,18,31,0.5)]" />
                    <p className="text-[10px] uppercase tracking-[0.3em] font-black text-blood mb-2">{item.period}</p>
                    <h4 className="text-oldpaper font-bold text-lg">{item.title}</h4>
                    <p className="text-zinc-400 mt-2">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {article.evidences.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-2xl font-serif italic text-oldpaper">Evidências Relacionadas</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {article.evidences.map((item, idx) => (
                  <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2">
                    <p className="text-oldpaper font-bold">{item.label}</p>
                    {user && <button type="button" onClick={() => examineEvidence(article.id, idx).then(() => alert('Evidência examinada. Sua investigação foi registrada!')).catch(console.error)} className="text-xs uppercase font-black tracking-wider border border-blood/30 rounded-lg px-3 py-2 text-blood hover:bg-blood/10">Examinar evidência · +5 XP</button>}
                    {item.type && <p className="text-[10px] uppercase tracking-[0.25em] text-blood font-black">{item.type}</p>}
                    <p className="text-zinc-400">{item.description}</p>
                    {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="text-blood text-sm">Ver referência</a>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h3 className="text-2xl font-serif italic text-oldpaper">Relatos do Véu</h3>
            <form onSubmit={handleComment} className="space-y-4">
              <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} rows={4} className="w-full rounded-2xl bg-white/5 border border-white/10 p-4 text-oldpaper outline-none focus:border-blood/40" placeholder="Compartilhe sua interpretação, hipótese ou experiência com este caso..." />
              <button className="px-6 py-4 rounded-2xl bg-blood text-white font-black uppercase tracking-[0.25em] text-xs">Registrar Comentário</button>
            </form>
            <div className="space-y-4">
              {article.comments.map(comment => (
                <div key={comment.id} className="rounded-2xl bg-white/5 border border-white/10 p-5">
                  <div className="flex items-start gap-4">
                    {comment.userAvatarUrl
                      ? <img src={comment.userAvatarUrl} className="w-12 h-12 shrink-0 rounded-full object-cover border border-white/10" alt={`Foto de ${comment.userName}`} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; (e.currentTarget.nextElementSibling as HTMLElement | null)?.classList.remove('hidden'); }} />
                      : null}
                    <div className={`w-12 h-12 shrink-0 rounded-full bg-blood/20 text-blood flex items-center justify-center font-bold ${comment.userAvatarUrl ? 'hidden' : ''}`}>{comment.userName.charAt(0).toUpperCase()}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-oldpaper font-bold">{comment.userName}</p>
                          <p className="text-zinc-500 text-xs uppercase tracking-widest">{new Date(comment.createdAt).toLocaleString('pt-BR')}</p>
                        </div>
                        <button onClick={() => toggleComment(comment.id)} disabled={commentBusy === comment.id} aria-pressed={comment.likedByMe}
                          aria-label={comment.likedByMe ? 'Descurtir comentário' : 'Curtir comentário'} title={comment.likedByMe ? 'Descurtir' : 'Curtir'}
                          className={`inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] font-black transition-all disabled:opacity-60 ${comment.likedByMe ? 'text-blood' : 'text-zinc-400 hover:text-blood'}`}>
                          <Heart size={14} className={comment.likedByMe ? 'fill-current' : ''}/>{comment.likeCount}</button>
                      </div>
                      <p className="text-zinc-300 mt-3 leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl bg-zinc-950 border border-white/10 p-6 space-y-5 sticky top-28">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] font-black text-zinc-500 mb-2">Conexões Ocultas</p>
              <div className="space-y-3">
                {(article.relatedArticles.length ? article.relatedArticles : article.occultConnections).map((item, idx) => (
                  <Link key={idx} to={item.slug ? `/artigo/${item.slug}` : '#'} className="block rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-blood/30 transition-all">
                    <p className="text-oldpaper font-bold">{item.title}</p>
                    {(item.reason || item.relation) && <p className="text-zinc-500 text-sm mt-2">{item.reason || item.relation}</p>}
                  </Link>
                ))}
                {!article.relatedArticles.length && !article.occultConnections.length && <p className="text-zinc-500 text-sm">Nenhuma conexão traçada ainda.</p>}
              </div>
            </div>
            {(article.entityName || article.inspirations.length > 0) && (
              <div className="space-y-3 border-t border-white/10 pt-5">
                <p className="text-[10px] uppercase tracking-[0.35em] font-black text-zinc-500">Rastros Temáticos</p>
                {article.entityName && <div><span className="text-zinc-500 text-xs uppercase tracking-widest">Entidade</span><p className="text-oldpaper mt-1">{article.entityName}</p></div>}
                {article.inspirations.length > 0 && <div className="flex flex-wrap gap-2">{article.inspirations.map(insp => <span key={insp} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.2em] text-zinc-300">{insp}</span>)}</div>}
              </div>
            )}
            {article.tags.length > 0 && <div className="flex flex-wrap gap-2">{article.tags.map(tag => <span key={tag} className="px-3 py-1 rounded-full bg-blood/10 border border-blood/20 text-[10px] uppercase tracking-[0.2em] text-blood">#{tag}</span>)}</div>}
            {article.buyUrl && <a href={article.buyUrl} target="_blank" rel="noopener noreferrer sponsored" className="w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-white text-black font-black uppercase tracking-[0.25em] text-xs hover:bg-oldpaper transition-all"><ShoppingCart size={14}/>{article.isBook ? 'Comprar o livro' : 'Comprar / Apoiar'}</a>}
            {!article.isBook && <Link to="/mapa" className="w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-oldpaper font-black uppercase tracking-[0.25em] text-xs"><Sparkles size={14}/>Ver no Mapa</Link>}
          </div>
        </aside>
      </div>
    </article>
  );
};
