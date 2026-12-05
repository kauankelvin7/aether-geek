import type { Metadata } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/silkscreen/400.css';
import '@fontsource/silkscreen/700.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNav from '@/components/BottomNav';
import BreakingTicker from '@/components/BreakingTicker';
import { SITE_URL, getPublishedPosts } from '@/lib/content';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Aether Geek — Cultura pop em alta definição',
    template: '%s — Aether Geek',
  },
  description:
    'Games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'Aether Geek',
    locale: 'pt_BR',
    url: SITE_URL,
    title: 'Aether Geek — Cultura pop em alta definição',
    description:
      'Games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
    images: [{ url: '/images/posts/cover-fallback.webp', width: 1280, height: 853, alt: 'Aether Geek' }],
  },
  twitter: { card: 'summary_large_image' },
  alternates: {
    types: { 'application/rss+xml': `${SITE_URL}/rss.xml` },
  },
};

/**
 * Aplica o tema salvo (localStorage 'aether-theme') ANTES da primeira
 * pintura: sem flash e sem erro de hidratação. Sem valor salvo, o CSS
 * segue prefers-color-scheme.
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('aether-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const latest = getPublishedPosts().slice(0, 5);
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Aether Geek',
    url: SITE_URL,
    slogan: 'Cultura pop em alta definição',
  };
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[90] focus:border focus:border-line focus:bg-accent focus:px-4 focus:py-2.5 focus:font-mono focus:text-sm focus:text-onAccent"
        >
          Ir para o conteúdo
        </a>
        <BreakingTicker posts={latest} />
        <Header />
        <main id="conteudo" className="wrap w-full">
          {children}
        </main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
