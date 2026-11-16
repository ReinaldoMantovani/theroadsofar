'use client';
import React, { useEffect, useState } from 'react';
import { Link, Navigate } from '../lib/router';
import { ArrowLeft, Upload, Mail, Calendar, Edit2, Check, X, Award, Sparkles, Heart, Trash2, Loader2 } from 'lucide-react';
import { Article, User } from '../types';
import { updateCurrentUser, uploadCurrentUserAvatar, removeCurrentUserAvatar, AVATAR_MAX_MB, AVATAR_TYPES } from '../lib/api/users';
import { useSite } from '../components/SiteContext';
import { getInvestigationProgress, type InvestigationProgress } from '../lib/api/investigation';

export const Profile: React.FC<{ user: User | null, articles: Article[], setArticles: (articles: Article[]) => void, setUser?: (user: User) => void }> = ({ user, articles, setUser }) => {
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [progress, setProgress] = useState<InvestigationProgress | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);
  const { favorites, notify, toggleFavorite } = useSite();

  useEffect(() => { if (user?.avatar) setAvatar(user.avatar); }, [user?.avatar]);
  useEffect(() => { setNewName(user?.name || ''); }, [user?.name]);
  useEffect(() => { if (user) getInvestigationProgress().then(setProgress).catch(() => {}); }, [user?.id]);
  if (!user) return <Navigate to="/login" />;

  const persistUser = (partial: Partial<User>) => {
    const updatedUser = { ...user, ...partial };
    localStorage.setItem('trsf_current_user_v1', JSON.stringify(updatedUser));
    setUser?.(updatedUser as User);
  };

  const apiMessage = (err: unknown, fallback: string) => {
    const r = (err as { response?: { status?: number; data?: { message?: string | string[] } } }).response;
    if (r?.status === 413) return `A imagem pode ter no máximo ${AVATAR_MAX_MB} MB.`;
    if (r?.status === 401) return 'Sua sessão expirou. Entre novamente.';
    if (r?.status === 429) return 'Muitas tentativas seguidas. Aguarde um minuto.';
    const m = r?.data?.message;
    return (Array.isArray(m) ? m.join('; ') : m) || fallback;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    // Conferência rápida no navegador (a API confere de novo pelo conteúdo do arquivo)
    if (!AVATAR_TYPES.includes(file.type)) return notify('Formato não aceito: envie JPG, PNG, WebP ou GIF.', 'error');
    if (file.size > AVATAR_MAX_MB * 1024 * 1024) return notify(`A imagem pode ter no máximo ${AVATAR_MAX_MB} MB.`, 'error');
    setUploading(true);
    try {
      const profile = await uploadCurrentUserAvatar(file);
      const url = profile.avatarUrl ? `${profile.avatarUrl}${profile.avatarUrl.includes('?') ? '&' : '?'}v=${Date.now()}` : '';
      persistUser({ avatar: url || undefined });
      setAvatar(url);
      notify('Imagem de perfil inserida com sucesso');
    } catch (err) {
      notify(apiMessage(err, 'Não foi possível salvar a imagem de perfil.'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarRemove = async () => {
    setUploading(true);
    try {
      await removeCurrentUserAvatar();
      persistUser({ avatar: undefined });
      setAvatar('');
      notify('Imagem de perfil removida', 'info');
    } catch (err) {
      notify(apiMessage(err, 'Não foi possível remover a imagem.'), 'error');
    } finally { setUploading(false); }
  };

  const handleSaveName = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return handleCancelEdit();
    setSavingName(true);
    try {
      const profile = await updateCurrentUser({ displayName: trimmed, bio: null });
      persistUser({ name: profile.displayName, createdAt: profile.createdAt });
      setIsEditingName(false);
      notify('Nome atualizado');
    } catch (err) {
      notify(apiMessage(err, 'Não foi possível salvar o nome.'), 'error');
    } finally { setSavingName(false); }
  };

  const handleCancelEdit = () => {
    setNewName(user.name);
    setIsEditingName(false);
  };

  const memberSince = user.createdAt ? new Date(user.createdAt).getFullYear() : new Date().getFullYear();

  return (
    <div className="min-h-screen pb-24">
      <div className="container mx-auto px-6 max-w-5xl pt-10">
        <Link to="/" className="inline-flex items-center gap-3 text-zinc-500 hover:text-blood transition-all group font-black uppercase text-[10px] tracking-widest bg-void/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 mb-12"><ArrowLeft size={14} /> Voltar</Link>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-14 mb-20">
          <div className="flex flex-col items-center md:items-start">
            <div className="relative group mb-8">
              {avatar ? <img src={avatar} alt={user.name} className="w-36 h-36 md:w-52 md:h-52 rounded-3xl object-cover border-4 border-blood/30 shadow-2xl" /> : <div className="w-36 h-36 md:w-52 md:h-52 rounded-3xl bg-zinc-800 border-4 border-blood/30 flex items-center justify-center text-blood shadow-2xl"><span className="text-6xl md:text-7xl font-serif font-bold italic">{user.name.charAt(0)}</span></div>}
              <label className={`absolute inset-0 rounded-3xl bg-black/60 transition-opacity flex items-center justify-center cursor-pointer focus-within:opacity-100 ${uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                <div className="flex flex-col items-center gap-2">
                  {uploading ? <Loader2 size={24} className="text-white animate-spin" /> : <Upload size={24} className="text-white" />}
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">{uploading ? 'Salvando...' : avatar ? 'Trocar foto' : 'Enviar foto'}</span>
                </div>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleAvatarUpload} disabled={uploading} className="sr-only" aria-label="Enviar foto de perfil" />
              </label>
            </div>
            <p className="text-zinc-600 text-[10px] uppercase tracking-widest text-center md:text-left">JPG, PNG, WebP ou GIF · até {AVATAR_MAX_MB} MB</p>
            {avatar && !uploading && (
              <button onClick={handleAvatarRemove} className="mt-3 inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-zinc-500 hover:text-blood"><Trash2 size={14}/>Remover foto</button>
            )}
          </div>
          <div className="md:col-span-2 space-y-8 min-w-0">
            <div className="space-y-4">
              {isEditingName ? (
                <div className="flex flex-col gap-4">
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="text-3xl md:text-5xl font-serif font-bold italic bg-white/5 border-2 border-blood rounded-xl p-4 text-oldpaper outline-none" autoFocus />
                  <div className="flex gap-3 flex-wrap">
                    <button onClick={handleSaveName} disabled={savingName} className="flex items-center gap-2 px-6 py-3 bg-blood text-white rounded-lg font-black uppercase text-[10px] tracking-widest"><Check size={18} /> Salvar</button>
                    <button onClick={handleCancelEdit} className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-oldpaper rounded-lg font-black uppercase text-[10px] tracking-widest"><X size={18} /> Cancelar</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <h1 className="text-4xl md:text-5xl font-serif font-bold italic text-oldpaper leading-tight break-words min-w-0">{user.name}</h1>
                  <button onClick={() => setIsEditingName(true)} className="p-3 text-zinc-500 hover:text-blood transition-all rounded-lg shrink-0"><Edit2 size={20} /></button>
                </div>
              )}
              <p className="text-zinc-400 text-lg md:text-xl flex items-center gap-3 break-all"><Mail size={20} className="text-blood shrink-0" />{user.email}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10"><p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Artigos Favoritados</p><p className="text-4xl font-serif font-bold text-blood">{favorites.length}</p></div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10"><p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Reputação</p><p className="text-4xl font-serif font-bold text-oldpaper">{progress?.points ?? user.reputationPoints ?? 0}</p></div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10"><p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Cargo Arcano</p><p className="text-oldpaper text-base font-serif italic flex items-center gap-2"><Award size={18} className="text-blood" /> {progress?.rank || user.readerRank || 'Recruta Sobrenatural'}</p></div>
            </div>

            <div className="rounded-3xl bg-zinc-900 border border-white/5 p-6 space-y-3">
              <div className="flex items-center gap-3 text-blood"><Sparkles size={16} /><span className="text-[10px] uppercase tracking-[0.35em] font-black">Progressão do Leitor</span></div>
              <p className="text-zinc-400">Comentários, favoritos, leituras e compartilhamentos ampliam sua presença no arquivo. Quanto maior sua reputação, mais você assume um papel dentro do universo do site.</p>
              {progress && (
                <div className="space-y-5 pt-4">
                  <p className="text-sm text-oldpaper">Próxima patente: <strong className="text-blood">{progress.nextRank}</strong> · faltam {progress.pointsToNextRank} XP</p>
                  <div className="flex flex-wrap gap-2">{progress.badges.map(b => <span key={b} className="rounded-xl px-3 py-2 border border-blood/30 bg-blood/10 text-oldpaper text-xs inline-flex items-center gap-2"><Award size={14}/>{b}</span>)}</div>
                  <h3 className="text-xl text-oldpaper font-serif italic">Missões de Investigação</h3>
                  <div className="grid sm:grid-cols-2 gap-3">{progress.missions.map(m => <div key={m.action} className="p-4 bg-black/30 rounded-2xl border border-white/10">
                    <p className="text-oldpaper font-bold">{m.completed ? '✓ ' : ''}{m.title}</p>
                    <p className="text-zinc-400 text-sm mt-1">{m.description}</p>
                    <div className="h-2 bg-white/10 rounded-full mt-3 overflow-hidden"><div className="h-full bg-blood transition-all" style={{width: `${Math.min(100, m.progress / m.target * 100)}%`}} /></div>
                    <p className="text-xs text-zinc-500 mt-2">{m.progress}/{m.target} · {m.completed ? 'Concluída' : 'Em andamento'}</p>
                  </div>)}</div>
                </div>
              )}
              <p className="text-zinc-500 text-sm inline-flex items-center gap-2"><Calendar size={16} /> Membro desde {memberSince}</p>
            </div>

            <div className="space-y-4">
              <h2 className="flex items-center gap-3 text-2xl font-serif italic text-oldpaper"><Heart size={20} className="text-blood fill-current" />Meus favoritos</h2>
              {favorites.length === 0 ? (
                <p className="text-zinc-500 text-sm">Nenhum artigo favoritado ainda. Abra um artigo e clique em <strong className="text-zinc-300">Favoritar</strong>.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {favorites.map(f => (
                    <div key={f.id} className="group relative flex gap-4 rounded-2xl bg-white/5 border border-white/10 p-3 hover:border-blood/30 transition-all">
                      <Link to={`/artigo/${f.slug}`} className="flex gap-4 min-w-0 flex-1">
                        {f.coverUrl ? <img src={f.coverUrl} alt="" className="w-20 h-20 shrink-0 rounded-xl object-cover" loading="lazy" /> : <div className="w-20 h-20 shrink-0 rounded-xl bg-zinc-800" />}
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.25em] font-black text-zinc-500">{f.categories[0] || 'Artigo'}</p>
                          <p className="text-oldpaper font-serif italic font-bold leading-snug line-clamp-2">{f.title}</p>
                        </div>
                      </Link>
                      <button onClick={async () => { try { await toggleFavorite(f.id); notify('Artigo removido dos favoritos', 'info'); } catch (err) { notify(apiMessage(err, 'Não foi possível remover.'), 'error'); } }}
                        aria-label={`Remover ${f.title} dos favoritos`} title="Remover dos favoritos" className="self-start p-2 text-blood hover:text-white"><Heart size={16} className="fill-current" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
