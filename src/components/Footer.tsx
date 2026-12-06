'use client';

import Link from 'next/link';
import React from 'react';
import { BrandLogo } from '@/design-system/ui/Monogram';
import { Rule } from '@/design-system/ui/Rule';
import { IconRss } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useConsent } from './privacy/ConsentProvider';

const ASCII_SIG = String.raw`
   █▀▀ ▀█▀ █▀▀ █▀█   █▀▀ █▀▀ █▀▀ █▄▀
   ██▄  █  ██▄ █▀▄   █▄█ ██▄ ██▄ █ █`.trim();

/**
 * Rodapé editorial em 4 colunas (P3.1 / P3.2):
 * Âncora estável #site-footer, links legais (/privacidade, /cookies, /termos) e
 * botão fixo "Preferências de Cookies" para revogação a qualquer momento (LGPD Art. 8º, § 5º).
 */
export default function Footer() {
  const { t } = useI18n();
  const { setCookieModalOpen, bannerVisible } = useConsent();

  const sections = [
    { slug: 'games', label: t.nav.games },
    { slug: 'cinema', label: t.nav.cinema },
    { slug: 'series', label: t.nav.series },
    { slug: 'tecnologia', label: t.nav.tecnologia },
    { slug: 'reviews', label: t.nav.reviews },
  ];

  return (
    <footer
      id="site-footer"
      className={`mt-20 bg-[var(--surface-paper)] ${bannerVisible ? 'pb-48 sm:pb-32' : ''}`}
    >
      <div className="wrap">
        <Rule variant="double" />
      </div>

      {/* Linha 1: Monograma + frase editorial */}
      <div className="wrap border-b border-[var(--rule)] py-7">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <Link href="/" aria-label="Éter Geek">
            <BrandLogo monogramSize={32} wordmarkClassName="text-2xl" />
          </Link>
          <p className="max-w-md font-serif text-sm italic text-[var(--ink-2)] sm:text-right">
            {t.siteTagline}
          </p>
        </div>
      </div>

      {/* 4 Colunas editoriais */}
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <nav aria-label={t.footer.sectionsTitle}>
          <h2 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)]">
            {t.footer.sectionsTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            {sections.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/editoria/${s.slug}`}
                  className="text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t.footer.aboutTitle}>
          <h2 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)]">
            {t.footer.aboutTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            <li>
              <Link href="/sobre" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.aboutPolicy}
              </Link>
            </li>
            <li>
              <Link href="/equipe" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.teamLink}
              </Link>
            </li>
            <li>
              <Link href="/correcoes" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.correctionsLink}
              </Link>
            </li>
            <li>
              <Link href="/contato" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.contactLink}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t.footer.legalTitle}>
          <h2 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)]">
            {t.footer.legalTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            <li>
              <Link href="/privacidade" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.privacyLink}
              </Link>
            </li>
            <li>
              <Link
                href="/cookies"
                className="inline-flex min-h-[36px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                {t.footer.cookiesLink}
              </Link>
            </li>
            <li>
              <Link href="/termos" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.termsLink}
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="text-left text-[var(--ink-2)] underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)] hover:decoration-[var(--ember)]"
              >
                {t.footer.cookiePreferences}
              </button>
            </li>
            <li>
              <Link href="/acessibilidade" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.accessibilityLink}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)]">
            {t.footer.followTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            <li>
              <a
                href="/rss.xml"
                className="inline-flex items-center gap-2 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                <IconRss size={16} className="text-[var(--ember)]" />
                {t.footer.rssLink}
              </a>
            </li>
            <li>
              <a href="/#newsletter" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.newsletterLink}
              </a>
            </li>
            <li>
              <Link href="/busca" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.nav.searchPage}
              </Link>
            </li>
            <li>
              <a href="/sitemap.xml" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t.footer.sitemapLink}
              </a>
            </li>
          </ul>
          <p className="mt-4 font-sans text-xs leading-relaxed text-[var(--ink-3)]">
            {t.footer.scheduleNote}
          </p>
        </div>
      </div>

      {/* Linha final + ASCII art easter egg discreto */}
      <div className="border-t border-[var(--rule)] py-6">
        <div className="wrap flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-xs text-[var(--ink-3)]">
            <span>{t.footer.copyright}</span>
            <Link href="/acessibilidade" className="hover:text-[var(--ink)]">
              {t.footer.accessibilityLink}
            </Link>
            <a href="/sitemap.xml" className="hover:text-[var(--ink)]">
              {t.footer.sitemapLink}
            </a>
          </div>
          <pre aria-hidden="true" className="ascii-sig opacity-70">
            {ASCII_SIG}
          </pre>
        </div>
      </div>
    </footer>
  );
}
