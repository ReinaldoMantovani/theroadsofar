'use client';
/**
 * Menu, rodapé, busca (Ctrl+K), banner de cookies e botão "voltar ao topo".
 * Marcação copiada do App.tsx do layout original (frontwork).
 */
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle, CheckCircle2, ChevronDown, Menu, Search, LogOut, Instagram, Twitter, Youtube, Globe, Zap, Send, Mail, User as UserIcon, ArrowUp, X } from 'lucide-react';
import { Link, useNavigate } from '../lib/router';
import { CommandPalette } from './CommandPalette';
import { CookieConsentBanner } from './CookieConsentBanner';
import { useSite } from './SiteContext';

type NavItem = { label: string; value: string | null; children?: { label: string; value: string; hint: string }[] };

const NAV: NavItem[] = [
  { label: 'Home', value: null },
  { label: 'Contos', value: 'Contos' },
  { label: 'Lendas', value: 'Lendas Urbanas' },
  { label: 'Cinema', value: 'Cinema' },
  {
    label: 'Relatos', value: 'Relatos Reais', children: [
      { label: 'Relatos reais', value: 'Relatos Reais', hint: 'Casos contados por quem viveu' },
      { label: 'Enviar relato', value: '/relatos', hint: 'Conte a sua história' },
    ],
  },
  { label: 'Análises', value: 'Análises' },
  { label: 'Livros', value: '/livros' },
  { label: 'Mapa', value: '/mapa' },
];

const navHref = (value: string | null) =>
  value ? (value.startsWith('/') ? value : `/?cat=${encodeURIComponent(value)}`) : '/';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { articles, user, logout, toasts, dismissToast } = useSite();
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const navigate = useNavigate();
  const hideChrome = pathname === '/login';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fecha os menus ao trocar de página
  useEffect(() => { setMobileMenuOpen(false); setOpenDropdown(null); }, [pathname]);

  // Esc ou clique fora fecham o dropdown
  useEffect(() => {
    if (!openDropdown) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenDropdown(null); };
    const onClick = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-nav-dropdown]')) setOpenDropdown(null); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [openDropdown]);

  // Pequeno atraso ao sair com o mouse para o menu não sumir no caminho até as opções
  const hoverOpen = (label: string) => { if (dropdownTimer.current) clearTimeout(dropdownTimer.current); setOpenDropdown(label); };
  const hoverClose = () => { if (dropdownTimer.current) clearTimeout(dropdownTimer.current); dropdownTimer.current = setTimeout(() => setOpenDropdown(null), 150); };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-void text-zinc-300 selection:bg-blood selection:text-white transition-colors duration-1000 overflow-x-hidden">
      <CookieConsentBanner />
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        articles={articles}
        isAdmin={false}
      />

      {!hideChrome && (
        <nav className="h-20 md:h-24 flex items-center justify-between gap-3 md:gap-6 px-5 md:px-12 2xl:px-20 fixed top-0 w-full z-[120] bg-void/90 backdrop-blur-xl border-b border-white/5">
          <Link to="/" className="shrink-0 text-2xl md:text-4xl xl:text-3xl 2xl:text-4xl font-serif font-bold italic tracking-tighter uppercase text-oldpaper hover:text-blood transition-all duration-500 whitespace-nowrap">
            THE ROAD <span className="text-blood hidden sm:inline">SO FAR</span><span className="text-blood sm:hidden">SF</span>
          </Link>

          <div className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-5 2xl:gap-9">
            {NAV.map(c => {
              const linkCls = 'py-2 leading-none text-[11px] font-black uppercase tracking-[0.25em] 2xl:tracking-[0.35em] whitespace-nowrap text-zinc-500 hover:text-oldpaper transition-all';
              if (!c.children) {
                return <Link key={c.label} to={navHref(c.value)} className={`${linkCls} hover:scale-110`}>{c.label}</Link>;
              }
              const open = openDropdown === c.label;
              return (
                <div key={c.label} data-nav-dropdown className="relative" onMouseEnter={() => hoverOpen(c.label)} onMouseLeave={hoverClose}>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={() => setOpenDropdown(open ? null : c.label)}
                    className={`${linkCls} inline-flex items-center gap-1.5 ${open ? 'text-oldpaper' : ''}`}
                  >
                    {c.label}
                    <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180 text-blood' : ''}`} />
                  </button>
                  {open && (
                    <div role="menu" className="absolute left-1/2 top-full -translate-x-1/2 pt-5">
                      <div className="w-64 rounded-2xl border border-white/10 bg-void/95 backdrop-blur-xl p-2 shadow-2xl shadow-black/60">
                        {c.children.map(sub => (
                          <Link
                            key={sub.label}
                            to={navHref(sub.value)}
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex items-start gap-3 rounded-xl px-4 py-3 hover:bg-white/5 group/item transition-all"
                          >
                            {sub.value === '/relatos'
                              ? <Send size={14} className="mt-0.5 shrink-0 text-blood" />
                              : <Zap size={14} className="mt-0.5 shrink-0 text-zinc-500 group-hover/item:text-blood" />}
                            <span>
                              <span className="block text-[11px] font-black uppercase tracking-[0.25em] text-zinc-300 group-hover/item:text-oldpaper">{sub.label}</span>
                              <span className="block mt-1 text-xs font-serif italic text-zinc-500 normal-case tracking-normal">{sub.hint}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            aria-label="Abrir menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden ml-auto text-zinc-500 hover:text-blood transition-all p-2"
          >
            <Menu size={24} />
          </button>
          
          <div className="flex shrink-0 items-center gap-3 md:gap-6 2xl:gap-8">
             <button onClick={() => setIsCommandPaletteOpen(true)} className="flex items-center gap-2 p-2 md:p-3 text-zinc-500 hover:text-blood transition-all group border border-white/10 rounded-xl md:rounded-2xl hover:border-blood/50">
                <Search className="w-5 h-5 md:w-[22px] md:h-[22px]" size={20} /><span className="hidden 2xl:block text-[9px] font-black opacity-40 group-hover:opacity-100">CTRL+K</span>
             </button>
             {user && (
               <div className="flex items-center gap-4 md:gap-6">
                 <Link to="/perfil" className="text-zinc-500 hover:text-blood transition-all hover:scale-110"><UserIcon size={20} /></Link>
                 <button onClick={() => { logout(); navigate('/'); }} className="text-zinc-500 hover:text-blood transition-all hover:scale-110"><LogOut size={20} /></button>
               </div>
             )}
             {!user && (
               <Link to="/login" className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 border border-zinc-500/30 px-4 md:px-8 py-2 md:py-3 rounded-xl md:rounded-2xl hover:bg-blood hover:text-white hover:border-blood transition-all">Entrar</Link>
             )}
          </div>
        </nav>
      )}

      {!hideChrome && mobileMenuOpen && (
        <div className="fixed top-20 md:top-24 left-0 right-0 z-[110] max-h-[calc(100vh-5rem)] overflow-y-auto bg-void/95 backdrop-blur-xl border-b border-blood/20 p-6 xl:hidden">
          <div className="space-y-1">
            {NAV.map(c => (
              <div key={c.label}>
                {c.children ? (
                  <>
                    <p className="text-sm font-black uppercase tracking-[0.4em] text-zinc-400 py-2 px-4">{c.label}</p>
                    <div className="ml-4 border-l border-blood/30 pl-2">
                      {c.children.map(sub => (
                        <Link
                          key={sub.label}
                          to={navHref(sub.value)}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] py-2 px-4 rounded-lg hover:bg-white/5 transition-all ${sub.value === '/relatos' ? 'text-blood' : 'text-zinc-500 hover:text-blood'}`}
                        >
                          {sub.value === '/relatos' && <Send size={12} />}{sub.label}
                        </Link>
                      ))}
                    </div>
                  </>
                ) : (
                  <Link
                    to={navHref(c.value)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-black uppercase tracking-[0.4em] text-zinc-500 hover:text-blood transition-all py-2 px-4 rounded-lg hover:bg-white/5"
                  >
                    {c.label}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`flex flex-1 ${!hideChrome ? 'pt-20 md:pt-24' : ''}`}>
        <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden relative">
          <div className="flex-1">
            {children}
          </div>

          {!hideChrome && (
            <footer className="bg-void py-20 md:py-48 border-t border-blood/10 relative overflow-hidden shrink-0 mt-auto">
              <div className="absolute top-0 left-0 w-full sm:w-[800px] h-full sm:h-[800px] bg-blood/5 blur-[100px] sm:blur-[150px] rounded-full -z-1 opacity-50" />
              <div className="container mx-auto px-10 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16">
                  <div className="space-y-6 md:space-y-10">
                    <Link to="/" className="text-4xl md:text-5xl font-serif font-bold italic tracking-tighter uppercase text-oldpaper inline-block hover:text-blood transition-all leading-tight">THE ROAD <br /><span className="text-blood">SO FAR</span></Link>
                    <p className="text-zinc-500 font-serif italic text-base md:text-lg leading-relaxed max-w-sm opacity-60">"Algumas portas não devem ser abertas, mas nós as abriremos para você de qualquer maneira."</p>
                    <div className="flex items-center gap-4 md:gap-6 pt-4">
                       <a href="#" className="p-3 md:p-4 bg-white/5 rounded-2xl md:rounded-3xl text-zinc-500 hover:text-blood transition-all"><Instagram size={20} /></a>
                       <a href="#" className="p-3 md:p-4 bg-white/5 rounded-2xl md:rounded-3xl text-zinc-500 hover:text-blood transition-all"><Twitter size={20} /></a>
                       <a href="#" className="p-3 md:p-4 bg-white/5 rounded-2xl md:rounded-3xl text-zinc-500 hover:text-blood transition-all"><Youtube size={20} /></a>
                    </div>
                  </div>
                  <div className="space-y-6 md:space-y-10">
                    <h4 className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-blood border-l-4 border-blood pl-4 md:pl-6">Navegação</h4>
                    <div className="grid grid-cols-1 gap-3 md:gap-5 text-[10px] md:text-[11px] font-black uppercase tracking-widest text-zinc-500">
                      {['Contos', 'Lendas', 'Cinema', 'Relatos', 'Livros', 'Mapa', 'Enviar Relato'].map(cat => (
                        <Link key={cat} to={cat === 'Livros' ? '/livros' : cat === 'Mapa' ? '/mapa' : cat === 'Enviar Relato' ? '/relatos' : '/'} className="hover:text-blood hover:translate-x-2 transition-all">{cat}</Link>
                      ))}
                      <Link to="/sobre" className="hover:text-blood hover:translate-x-2 transition-all">Sobre</Link>
                    </div>
                  </div>
                  <div className="space-y-6 md:space-y-10">
                    <h4 className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-blood border-l-4 border-blood pl-4 md:pl-6">Jurídico</h4>
                    <div className="grid grid-cols-1 gap-3 md:gap-5 text-[10px] md:text-[11px] font-black uppercase tracking-widest text-zinc-600">
                      <Link to="/privacidade" className="hover:text-blood transition-colors">Privacidade</Link>
                      <Link to="/termos" className="hover:text-blood transition-colors">Termos</Link>
                      <Link to="/cookies" className="hover:text-blood transition-colors">Cookies</Link>
                      <Link to="/contato" className="pt-4 flex items-center gap-3 text-zinc-500 hover:text-blood transition-colors"><Mail size={16} className="shrink-0" />Contato</Link>
                    </div>
                  </div>
                  <div className="space-y-6 md:space-y-10">
                    <h4 className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-blood border-l-4 border-blood pl-4 md:pl-6">Sintonize</h4>
                    <div className="relative group">
                      <input type="email" placeholder="E-MAIL" className="w-full bg-white/5 p-4 md:p-6 rounded-xl md:rounded-[2rem] outline-none border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] focus:ring-4 ring-blood/10 text-oldpaper transition-all" />
                      <button className="absolute right-2 md:right-3 top-2 md:top-3 bottom-2 md:bottom-3 px-4 md:px-6 bg-blood text-white rounded-lg md:rounded-2xl hover:bg-rust transition-all"><Send size={16} /></button>
                    </div>
                  </div>
                </div>
                <div className="mt-16 md:mt-32 pt-10 md:pt-16 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-10 opacity-20">
                  <p className="text-[9px] md:text-[11px] font-bold text-zinc-400 uppercase tracking-[0.5em] md:tracking-[1em] text-center leading-relaxed">TRSF &copy; 2026 &bull; Multiverso do Terror</p>
                  <div className="flex flex-wrap justify-center gap-6 md:gap-12 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    <span className="flex items-center gap-2 md:gap-3"><Globe size={14} /></span>
                    <span className="flex items-center gap-2 md:gap-3"><Zap size={14} /> The Road So Far</span>
                  </div>
                </div>
              </div>
            </footer>
          )}
        </main>
      </div>

      {!hideChrome && showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-[110] p-4 bg-blood hover:bg-rust text-white rounded-full shadow-2xl shadow-blood/30 transition-all hover:scale-110 active:scale-95 animate-in fade-in slide-in-from-bottom-4 duration-300"
          aria-label="Voltar ao topo"
        >
          <ArrowUp size={24} />
        </button>
      )}

      {/* Avisos (sucesso/erro) */}
      <div aria-live="polite" className="fixed top-24 md:top-28 right-4 md:right-8 z-[200] flex flex-col gap-3 w-[min(92vw,380px)] pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} role={t.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-2xl shadow-black/60 backdrop-blur-xl animate-in fade-in slide-in-from-right-4 duration-300 ${
              t.tone === 'error' ? 'bg-blood/15 border-blood/40 text-red-100' : t.tone === 'info' ? 'bg-zinc-900/95 border-white/10 text-zinc-200' : 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100'}`}>
            {t.tone === 'error' ? <AlertTriangle size={18} className="mt-0.5 shrink-0 text-blood" /> : <CheckCircle2 size={18} className={`mt-0.5 shrink-0 ${t.tone === 'info' ? 'text-zinc-400' : 'text-emerald-400'}`} />}
            <p className="flex-1 text-sm leading-relaxed">{t.message}</p>
            <button onClick={() => dismissToast(t.id)} aria-label="Fechar aviso" className="shrink-0 text-zinc-400 hover:text-white"><X size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
