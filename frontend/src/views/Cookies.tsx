'use client';
import React from 'react';
import Ghosts from '../components/Ghosts';

export const Cookies: React.FC = () => {
  return (
    <div className="min-h-[60vh] relative overflow-hidden">
      <Ghosts />
      <div className="container mx-auto px-6 py-24 relative z-10">
        <h1 className="text-3xl md:text-5xl font-serif font-bold italic text-oldpaper">Política de Cookies</h1>
        <div className="mt-6 text-zinc-400 leading-relaxed max-w-3xl">
          <p className="mb-4">Utilizamos cookies essenciais para funcionamento do site e cookies analíticos para melhorar a experiência. Você pode controlar preferências no seu navegador.</p>
        </div>
      </div>
    </div>
  );
};

export default Cookies;
