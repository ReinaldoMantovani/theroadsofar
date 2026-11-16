'use client';

import React from 'react';

export const AdSlot = ({ type }: { type: 'banner' | 'inline' }) => (
  <div className={`my-8 bg-zinc-900/10 dark:bg-zinc-100/5 border border-dashed border-blood/20 flex flex-col items-center justify-center transition-all hover:border-blood/40 group ${type === 'banner' ? 'h-24 md:h-32 w-full' : 'h-48 md:h-64'}`}>
    <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-zinc-500 opacity-40 group-hover:opacity-100 transition-opacity">Espaço Publicitário Amaldiçoado</p>
    <div className="text-[8px] text-zinc-400 mt-2">AdSense Placeholder</div>
  </div>
);

export const SectionTitle = ({ children, icon: Icon }: any) => (
  <div className="flex items-center gap-3 mb-8 md:mb-12">
    {Icon && <Icon className="text-blood animate-pulse shrink-0 w-5 h-5 md:w-6 md:h-6" size={20} />}
    <h2 className="text-2xl md:text-5xl font-serif font-bold italic tracking-tighter uppercase leading-none">{children}</h2>
    <div className="h-px flex-1 bg-gradient-to-r from-blood/40 to-transparent" />
  </div>
);
