'use client';
import React, { useEffect, useState } from 'react';
import { Link } from '../lib/router';

const COOKIE_KEY = 'trsf_cookie_consent_v1';

export const CookieConsentBanner: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const value = localStorage.getItem(COOKIE_KEY);
    if (!value) setOpen(true);
  }, []);

  const save = (mode: 'accepted' | 'essential') => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ mode, at: new Date().toISOString() }));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[300] p-4 md:p-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-zinc-950/95 backdrop-blur-2xl shadow-2xl p-5 md:p-6">
        <div className="flex flex-col lg:flex-row gap-5 lg:items-center lg:justify-between">
          <div className="space-y-2 min-w-0">
            <p className="text-oldpaper font-black uppercase tracking-[0.25em] text-[10px]">Cookies, Privacidade e Termos</p>
            <p className="text-zinc-300 text-sm md:text-base leading-relaxed">
              Usamos cookies essenciais e, com sua permissão, cookies para melhorar a experiência, segurança e métricas do site.
              Ao continuar, você concorda com nossa <Link to="/privacidade" className="text-blood underline">Política de Privacidade</Link>,
              <Link to="/cookies" className="text-blood underline ml-1">Política de Cookies</Link> e
              <Link to="/termos" className="text-blood underline ml-1">Termos de Uso</Link>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button onClick={() => save('essential')} className="px-5 py-3 rounded-2xl border border-white/10 text-zinc-300 hover:bg-white/5 transition-all font-black uppercase text-[10px] tracking-[0.2em]">Somente essenciais</button>
            <button onClick={() => save('accepted')} className="px-5 py-3 rounded-2xl bg-blood text-white hover:bg-rust transition-all font-black uppercase text-[10px] tracking-[0.2em]">Aceitar e continuar</button>
          </div>
        </div>
      </div>
    </div>
  );
};
