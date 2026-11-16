'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '../lib/router';
import { Search, BookOpen, Plus, Skull, User as UserIcon } from 'lucide-react';
import { Article } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
  isAdmin: boolean;
}

export const CommandPalette = ({ isOpen, onClose, articles, isAdmin }: CommandPaletteProps) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredArticles = articles.filter(a => 
    a.title.toLowerCase().includes(query.toLowerCase()) || 
    a.category.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  return (
    <div className="fixed inset-0 z-[2000] flex items-start justify-center pt-[10vh] md:pt-[15vh] px-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-void/90 backdrop-blur-md" onClick={onClose} />
      <div className="w-full max-w-2xl bg-zinc-900 border border-blood/30 rounded-[1.5rem] md:rounded-[2rem] shadow-[0_0_100px_rgba(193,18,31,0.3)] relative z-10 overflow-hidden">
        <div className="flex items-center p-4 md:p-6 border-b border-white/5">
          <Search className="text-blood mr-4 shrink-0" size={20} />
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Buscar pesadelos... (CTRL+K)" 
            className="flex-1 bg-transparent outline-none text-oldpaper font-serif italic text-lg md:text-xl placeholder:text-zinc-700"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && onClose()}
          />
        </div>
        <div className="p-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {query.length > 0 ? (
            <div className="space-y-2 mb-6">
              <p className="px-4 text-[9px] font-black uppercase tracking-widest text-zinc-600 mb-2">Resultados</p>
              {filteredArticles.map(a => (
                <button 
                  key={a.id} 
                  onClick={() => { navigate(`/artigo/${a.slug}`); onClose(); }}
                  className="w-full flex items-center gap-4 p-3 md:p-4 hover:bg-blood/10 rounded-xl md:rounded-2xl transition-all group text-left"
                >
                  <img src={a.coverImage} className="w-10 h-10 md:w-12 md:h-12 rounded-lg object-cover grayscale group-hover:grayscale-0" alt="" />
                  <div>
                    <p className="text-sm font-bold text-zinc-300 group-hover:text-oldpaper line-clamp-1">{a.title}</p>
                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">{a.category}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="px-4 text-[9px] font-black uppercase tracking-widest text-zinc-600 mb-2">Atalhos</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button onClick={() => { navigate('/'); onClose(); }} className="flex items-center gap-3 p-4 hover:bg-white/5 rounded-2xl transition-all text-zinc-400 hover:text-white group text-left">
                  <BookOpen size={18} className="text-blood" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Início</span>
                </button>
                {isAdmin && (
                  <button onClick={() => { navigate('/admin/posts/new'); onClose(); }} className="flex items-center gap-3 p-4 hover:bg-white/5 rounded-2xl transition-all text-zinc-400 hover:text-white group text-left">
                    <Plus size={18} className="text-blood" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Nova Transmissão</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
