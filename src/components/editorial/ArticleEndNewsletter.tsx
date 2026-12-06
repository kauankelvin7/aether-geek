'use client';

import React from 'react';
import { Kicker } from '@/design-system/ui/Kicker';
import { useI18n } from '@/lib/i18n/I18nProvider';
import NewsletterForm from '../NewsletterForm';

/**
 * CTA editorial compacto da newsletter ao fim da matéria (P2.2 — Peak-End Rule),
 * aproveitando o encerramento natural da leitura sem popups invasivos.
 */
export function ArticleEndNewsletter() {
  const { t } = useI18n();

  return (
    <section
      id="newsletter-box"
      aria-labelledby="article-end-newsletter-title"
      className="mx-auto mt-10 max-w-reading border-y-2 border-[var(--ink)] bg-[var(--surface-elevated)] px-5 py-6 sm:px-7 sm:py-7"
    >
      <Kicker accent="ember">{t.article.endNewsletterKicker}</Kicker>
      <h2
        id="article-end-newsletter-title"
        className="mt-2 font-display text-2xl font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]"
      >
        {t.article.endNewsletterTitle}
      </h2>
      <p className="mt-2 font-serif text-base leading-relaxed text-[var(--ink-2)]">
        {t.article.endNewsletterDesc}
      </p>
      <div className="mt-4">
        <NewsletterForm />
      </div>
    </section>
  );
}
