import type { Config } from 'tailwindcss';

// Tema idêntico ao layout original (frontwork): o mesmo tailwind.config que
// estava no <script> do index.html, agora compilado pelo Next.js.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        blood: '#C1121F',
        rust: '#8B0000',
        void: '#070707',
        corpse: '#3A5A40',
        oldpaper: '#F2EFEA',
      },
      fontFamily: {
        serif: ['Crimson Text', 'serif'],
        sans: ['Space Grotesk', 'sans-serif'],
      },
    },
  },
  // Sem plugins: o original usava o Tailwind via CDN, sem @tailwindcss/typography,
  // então as classes "prose" não aplicam estilo — o visual do artigo vem do globals.css.
  plugins: [],
};

export default config;
