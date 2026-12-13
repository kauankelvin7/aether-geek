import type { Metadata } from 'next';
import { Geist, Geist_Mono, Newsreader, Pixelify_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

import { BRAND } from '@/lib/brand';
import { SITE_URL, ensurePostsLoaded, getHomeEdition, getSearchIndex } from '@/lib/content';
import { safeJsonLd } from '@/lib/sanitize';
import { LOCALE_INIT_SCRIPT } from '@/lib/i18n/config';
import { CONSENT_MODE_INIT_SCRIPT } from '@/lib/consent';
import { MOTION_INIT_SCRIPT } from '@/lib/motion';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { ToastProvider } from '@/design-system/ui/Toast';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ConsentProvider } from '@/components/privacy/ConsentProvider';
import { AdSenseScript } from '@/components/privacy/AdSenseScript';
import { CookieBanner } from '@/components/privacy/CookieBanner';
import { CookiePreferencesModal } from '@/components/privacy/CookiePreferencesModal';
import { MastheadHeader } from '@/components/layout/MastheadHeader';
import { EmPautaTicker } from '@/components/layout/EmPautaTicker';
import { PreferencesModal } from '@/components/layout/PreferencesModal';
import { SkipToContent } from '@/components/layout/SkipToContent';
import { Analytics } from '@/components/analytics/Track';
import { EasterEgg8Bit } from '@/components/EasterEgg8Bit';
import Footer from '@/components/Footer';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  adjustFontFallback: true,
  variable: '--font-newsreader',
});

const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-geist',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-geist-mono',
});

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  preload: false,
  display: 'swap',
  variable: '--font-pixelify',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s — ${BRAND.name}`,
  },
  description: BRAND.description,
  icons: {
    icon: [
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  // Imagem grande liberada para Google Discover/busca: as capas oficiais
  // têm 1200px+ de largura, mas sem max-image-preview:large o Google
  // pode limitar a prévia a thumbnail pequeno.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: BRAND.name,
    locale: BRAND.ogLocale,
    url: SITE_URL,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    images: [{ url: '/api/og', width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: { card: 'summary_large_image' },
  alternates: {
    canonical: SITE_URL,
    types: { 'application/rss+xml': `${SITE_URL}/rss.xml` },
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await ensurePostsLoaded();
  const edition = getHomeEdition();
  const searchIndex = getSearchIndex();
  const editionIsoDate = edition.lead?.publishedAt ?? '2026-12-06T09:00:00-03:00';

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: BRAND.name,
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    slogan: BRAND.tagline,
    publishingPrinciples: `${SITE_URL}/sobre`,
    correctionsPolicy: `${SITE_URL}/correcoes`,
  };

  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${newsreader.variable} ${geist.variable} ${geistMono.variable} ${pixelifySans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_MODE_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOCALE_INIT_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
        />
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>
              <ConsentProvider>
                <SmoothScroll>
                  <AdSenseScript />
                  <div id="app-shell">
                    <SkipToContent />

                    {/* Protótipo v2: Faixa EM PAUTA no topo, seguida por Dateline + Nameplate + Nav */}
                    <EmPautaTicker posts={edition.ticker} />
                    <MastheadHeader
                      searchIndex={searchIndex}
                      editionIsoDate={editionIsoDate}
                    />

                    <main id="conteudo" className="wrap w-full">
                      {children}
                    </main>

                    <Footer />
                  </div>
                  <CookieBanner />
                  <CookiePreferencesModal />
                  <PreferencesModal />
                  <EasterEgg8Bit />
                  <Analytics />
                  <Toaster
                    position="bottom-left"
                    toastOptions={{
                      style: {
                        borderRadius: '0px',
                        border: '1px solid var(--ink)',
                        background: 'var(--surface-paper)',
                        color: 'var(--ink)',
                        fontFamily: 'var(--font-geist-mono), monospace',
                        fontSize: '12px',
                      },
                    }}
                  />
                </SmoothScroll>
              </ConsentProvider>
            </ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
