'use client';
import React from 'react';
import Ghosts from '../components/Ghosts';
import { Link } from '../lib/router';

export const About: React.FC = () => {
  return (
    <div className="min-h-[60vh] relative overflow-hidden">
      <Ghosts />
      <div className="container mx-auto px-6 py-24 relative z-10">
        <h1 className="text-4xl md:text-6xl font-serif font-bold italic text-oldpaper">Sobre Nós</h1>
        <p className="mt-6 max-w-3xl text-zinc-400 leading-relaxed font-serif italic">Somos um farol para histórias que não deveriam ser encontradas — e mesmo assim as trazemos à luz. Este site coleciona relatos, lendas e ensaios que exploram o desconhecido.</p>
        <div className="mt-10">
          <Link to="/contato" className="inline-block px-6 py-3 bg-blood text-white rounded-xl hover:bg-rust transition-all">Entrar em contato</Link>
        </div>
      </div>
    </div>
  );
};

export default About;
