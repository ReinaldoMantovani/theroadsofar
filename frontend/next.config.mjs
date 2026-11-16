// Next.js 14 não aceita next.config.ts (só a partir do 15) — por isso .mjs

// A CSP precisa liberar a URL da API em uso (produção ou http://localhost:3001 no teste local)
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL ?? 'https://api.theroadsofar.com.br/api/v1').origin;
  } catch {
    return 'https://api.theroadsofar.com.br';
  }
})();

const isDev = process.env.NODE_ENV === 'development';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: { ignoreDuringBuilds: true },
  // Links antigos do site anterior continuam funcionando
  async redirects() {
    return [
      { source: '/artigos/:slug', destination: '/artigo/:slug', permanent: true },
      { source: '/artigos', destination: '/', permanent: true },
      { source: '/cadastro', destination: '/login', permanent: true },
      { source: '/forgot-password', destination: '/esqueci-senha', permanent: true },
      { source: '/reset-password', destination: '/resetar-senha', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // YouTube: vídeo de fundo da página Contato e vídeos do quadro de investigação
              `script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com${isDev ? " 'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http://localhost:*",
              `media-src 'self' https: ${apiOrigin}`,
              "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
              `connect-src 'self' ${apiOrigin}${isDev ? ' ws://localhost:*' : ''}`,
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
