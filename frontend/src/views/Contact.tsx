'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [showScare, setShowScare] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = () => {
      playerRef.current = new window.YT.Player('youtube-background', {
        videoId: 'Q8OpTo4eB_4',
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          loop: 1,
          playlist: 'Q8OpTo4eB_4',
          mute: 1
        },
        events: {
          onReady: (event: any) => {
            event.target.playVideo();
            event.target.mute();
          }
        }
      });
    };

    if (window.YT?.Player) {
      window.onYouTubeIframeAPIReady();
    }
  }, []);

  const toggleMute = () => {
    if (playerRef.current) {
      if (isMuted) {
        playerRef.current.unMute();
      } else {
        playerRef.current.mute();
      }
      setIsMuted(!isMuted);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    setShowScare(true);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* YouTube Background */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <div id="youtube-background" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
        <div className="absolute inset-0 bg-black/35 backdrop-blur-[2px]" />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-24 relative z-10 max-w-3xl">
        <h1 className="text-3xl md:text-5xl font-serif font-bold italic text-oldpaper">Contato</h1>
        <p className="mt-4 text-zinc-400">Tem algo para nos contar? Use o formulário abaixo. Garantimos resposta o mais breve possível.</p>

        {sent && (
          <div className="mt-8 p-6 bg-white/5 rounded-xl text-oldpaper">Obrigado — sua mensagem foi enviada.</div>
        )}

        {!sent && (
          <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome"
              className="p-4 rounded-lg bg-white/5 border border-white/5 outline-none text-oldpaper placeholder:text-zinc-600"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              type="email"
              className="p-4 rounded-lg bg-white/5 border border-white/5 outline-none text-oldpaper placeholder:text-zinc-600"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mensagem"
              rows={6}
              className="p-4 rounded-lg bg-white/5 border border-white/5 outline-none text-oldpaper placeholder:text-zinc-600"
            />
            {error && <div className="text-sm text-rose-400">{error}</div>}
            <div className="flex items-center gap-4">
              <button type="submit" className="px-6 py-3 bg-blood text-white rounded-xl hover:bg-rust transition-all">
                Enviar
              </button>
              <button
                type="button"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-4 py-2 border border-white/10 text-oldpaper rounded-lg hover:border-blood transition-all"
              >
                Limpar
              </button>
            </div>
          </form>
        )}

        {showScare && (
          <div className="scare-overlay" role="dialog" aria-modal="true">
            <div className="scare-card">
              <div className="scare-face" />
              <div>
                <div className="scare-text">Te vejo em breve</div>
                <div className="scare-sub">Obrigado por alcançar o outro lado.</div>
                <div className="mt-6">
                  <button
                    onClick={() => setShowScare(false)}
                    className="px-5 py-2 bg-white/5 border border-white/10 rounded-lg hover:border-blood text-oldpaper transition-all"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mute Button - Reduced Size */}
      <button
        onClick={toggleMute}
        className="fixed bottom-8 left-8 z-50 p-2 bg-blood/80 hover:bg-blood text-white rounded-full transition-all shadow-lg backdrop-blur-sm border border-blood/50"
        title={isMuted ? 'Ativar som' : 'Desativar som'}
        aria-label={isMuted ? 'Ativar som' : 'Desativar som'}
      >
        {isMuted ? (
          <VolumeX size={18} className="group-hover:scale-110 transition-transform" />
        ) : (
          <Volume2 size={18} className="group-hover:scale-110 transition-transform" />
        )}
      </button>
    </div>
  );
};

export default Contact;
