import type { Metadata } from 'next';
import './globals.css';
import { SiteProvider } from '../components/SiteContext';
import { SiteShell } from '../components/SiteShell';
import { fetchInitialArticles } from '../lib/server/fetchArticles';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://theroadsofar.com.br'),
  title: {
    default: 'THE ROAD SO FAR | Pesadelos Reais & Horror Psicológico',
    template: '%s | THE ROAD SO FAR',
  },
  description: 'Contos sobrenaturais, lendas urbanas e o melhor do horror cinematográfico.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'The Road So Far',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialArticles = await fetchInitialArticles();

  return (
    <html lang="pt-BR">
      <head>
        {/* Mesmas fontes do layout original (os nomes são usados também nos CSS do mapa/quadro) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,700;1,400;1,700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="dark transition-colors duration-500 overflow-x-hidden selection:bg-blood selection:text-white">
        <div className="noise"></div>
        <SiteProvider initialArticles={initialArticles}>
          <SiteShell>{children}</SiteShell>
        </SiteProvider>
      </body>
    </html>
  );
}
