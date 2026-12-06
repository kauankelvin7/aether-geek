import type { Metadata } from 'next';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/inter';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './globals.css';

import { SITE_URL, getHomeEdition, getSearchIndex } from '@/lib/content';
import { safeJsonLd } from '@/lib/sanitize';
import { LOCALE_INIT_SCRIPT } from '@/lib/i18n/config';
import { CONSENT_MODE_INIT_SCRIPT } from '@/lib/consent';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { ToastProvider } from '@/design-system/ui/Toast';
import { ConsentProvider } from '@/components/privacy/ConsentProvider';
import { AdSenseScript } from '@/components/privacy/AdSenseScript';
import { CookieBanner } from '@/components/privacy/CookieBanner';
import { CookiePreferencesModal } from '@/components/privacy/CookiePreferencesModal';
import { MastheadHeader } from '@/components/layout/MastheadHeader';
import { EmPautaTicker } from '@/components/layout/EmPautaTicker';
import { PreferencesModal } from '@/components/layout/PreferencesModal';
import { SkipToContent } from '@/components/layout/SkipToContent';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Éter Geek — Contexto, fontes primárias e zero clickbait',
    template: '%s — Éter Geek',
  },
  description:
    'Jornal digital de games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'Éter Geek',
    locale: 'pt_BR',
    url: SITE_URL,
    title: 'Éter Geek — Contexto, fontes primárias e zero clickbait',
    description:
      'Jornal digital de games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
    images: [{ url: '/api/og', width: 1200, height: 630, alt: 'Éter Geek' }],
  },
  twitter: { card: 'summary_large_image' },
  alternates: {
    types: { 'application/rss+xml': `${SITE_URL}/rss.xml` },
  },
};

/**
 * Aplica o tema salvo (localStorage 'aether-theme') ANTES da primeira pintura:
 * sem flash e sem erro de hidratação. Sem valor salvo, o CSS segue prefers-color-scheme.
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('aether-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const edition = getHomeEdition();
  const searchIndex = getSearchIndex();
  const editionIsoDate = edition.lead?.publishedAt ?? '2026-12-05T09:00:00-03:00';

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: 'Éter Geek',
    url: SITE_URL,
    slogan: 'Contexto, fontes primárias e zero clickbait.',
    publishingPrinciples: `${SITE_URL}/sobre`,
    correctionsPolicy: `${SITE_URL}/correcoes`,
  };

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_MODE_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOCALE_INIT_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
        />
        <I18nProvider>
          <ToastProvider>
            <ConsentProvider>
              <AdSenseScript />
              <div id="app-shell">
                <SkipToContent />

                <MastheadHeader
                  searchIndex={searchIndex}
                  editionNumber={edition.editionNumber}
                  editionIsoDate={editionIsoDate}
                />
                <EmPautaTicker posts={edition.ticker} />

                <main id="conteudo" className="wrap w-full">
                  {children}
                </main>

                <Footer />
              </div>
              <CookieBanner />
              <CookiePreferencesModal />
              <PreferencesModal />
            </ConsentProvider>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
