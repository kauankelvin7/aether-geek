'use client';

import Link from 'next/link';
import React from 'react';
import type { Article } from '@/lib/domain';
import { IconSource } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

/**
 * Caixa de fontes verificáveis (Seção 1 / 5.4 / 9.1):
 * torna visível na interface a promessa "contexto, fontes primárias e zero clickbait".
 */
export function SourcesBox({ post }: { post: Article }) {
  const { t } = useI18n();

  return (
    <aside
      aria-labelledby="fontes-primarias-titulo"
      className="border-y-2 border-[var(--ink)] bg-[var(--paper-alt)] p-5 sm:p-6"
    >
      <div className="flex items-center gap-2">
        <IconSource size={20} className="text-[var(--ember)]" />
        <h2
          id="fontes-primarias-titulo"
          className="font-pixel text-[0.8125rem] uppercase tracking-[0.06em] text-[var(--ink)]"
        >
          {t.article.primarySources}
        </h2>
      </div>

      <p className="mt-2.5 font-sans text-sm leading-relaxed text-[var(--ink-2)]">
        {t.home.byAuthor}{' '}
        <Link
          href="/equipe"
          className="font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ember)]"
        >
          {post.author}
        </Link>{' '}
        — Aether Geek. {t.article.sourcesNote}
      </p>

      <ul className="mt-4 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
        {post.sources.map((s) => (
          <li key={s.url} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-sm font-medium text-[var(--ink)] underline decoration-[var(--ember)] underline-offset-4 hover:text-[var(--ember)]"
            >
              {s.name}
            </a>
            <span className="font-pixel text-[0.6875rem] uppercase tracking-[0.05em] text-[var(--ink-3)]">
              {s.type === 'secondary' ? t.article.secondaryBadge : t.article.primaryBadge}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3.5 font-mono text-xs text-[var(--ink-3)]">
        {t.article.coverPhoto}: {post.cover.credit}
        {post.cover.license ? ` (${post.cover.license})` : ''}.{' '}
        <Link href="/sobre" className="text-[var(--ink)] underline underline-offset-4">
          {t.article.howWeWork}
        </Link>
      </p>
    </aside>
  );
}
