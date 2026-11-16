'use client';
import React from 'react';
import Ghosts from '../components/Ghosts';

export const Terms: React.FC = () => {
  return (
    <div className="min-h-[60vh] relative overflow-hidden">
      <Ghosts />
      <div className="container mx-auto px-6 py-24 relative z-10">
        <h1 className="text-3xl md:text-5xl font-serif font-bold italic text-oldpaper">Termos de Uso</h1>
        <div className="mt-6 text-zinc-400 leading-relaxed max-w-3xl">
          <p className="mb-4">Ao acessar e utilizar este site, você concorda que as histórias e conteúdos são para entretenimento. Não oferecemos garantias sobre veracidade dos relatos.</p>
          <p className="mb-4">Respeitamos direitos autorais. Se você acredita que um conteúdo viola seus direitos, entre em contato conosco.</p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
