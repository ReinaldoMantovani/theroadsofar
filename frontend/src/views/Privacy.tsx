'use client';
import React from 'react';
import Ghosts from '../components/Ghosts';

export const Privacy: React.FC = () => {
  return (
    <div className="min-h-[60vh] relative overflow-hidden">
      <Ghosts />
      <div className="container mx-auto px-6 py-24 relative z-10">
        <h1 className="text-3xl md:text-5xl font-serif font-bold italic text-oldpaper">Política de Privacidade</h1>
        <div className="mt-6 text-zinc-400 leading-relaxed max-w-3xl">
          <p className="mb-4">Coletamos apenas o necessário dos visitantes (ex.: e-mail para newsletter). Não vendemos dados a terceiros.</p>
          <p className="mb-4">Para solicitações relacionadas a dados pessoais, entre em contato conosco pelo formulário de contato.</p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
