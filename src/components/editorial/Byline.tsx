'use client';

import Link from 'next/link';
import React from 'react';
import type { Article } from '@/lib/domain';
import { formatDate, scoreLabel } from '@/lib/format';
import { IconShare } from '@/design-system/icons';
import { useToast } from '@/design-system/ui/Toast';
import { useI18n } from '@/lib/i18n/I18nProvider';
import SaveButton from '../SaveButton';

/**
 * Byline jornalística (Seção 5.4 / 14.6 / 14.7):
 * assinatura com link para Equipe, regra de data explícita (publicado / atualizado / revisitado),
 * tempo de leitura, nota da review, botão Salvar e ShareMenu acessível.
 */
export function Byline({ post }: { post: Article }) {
  const { locale, t } = useI18n();
  const { notify } = useToast();

  const hasDistinctUpdate =
    post.updatedAt &&
    post.updatedAt.slice(0, 10) !== post.publishedAt.slice(0, 10);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.subtitle, url });
        return;
      } catch {
        // fallback para copiar link
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      notify(t.article.linkCopied);
    } catch {
      notify(url);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[var(--rule)] py-3.5">
      <div className="space-y-1 font-mono text-xs text-[var(--ink-2)]">
        <p>
          {t.home.byAuthor}{' '}
          <Link
            href="/equipe"
            className="font-sans text-sm font-bold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ember)]"
          >
            {post.author}
          </Link>
          <span className="mx-2 text-[var(--rule)]">·</span>
          <span>
            {post.readTimeMinutes} {t.home.minRead}
          </span>
          {post.review ? (
            <>
              <span className="mx-2 text-[var(--rule)]">·</span>
              <strong className="font-pixel text-[0.75rem] text-[var(--ember)]">
                {scoreLabel(post.review.score, locale)}/10
              </strong>
            </>
          ) : null}
        </p>
        <p className="text-[var(--ink-3)]">
          <span>
            {post.dateRule === 'revisited' ? t.article.revisitedOn : t.article.publishedOn}{' '}
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
          </span>
          {hasDistinctUpdate ? (
            <>
              <span className="mx-2 text-[var(--rule)]">·</span>
              <span>
                {t.article.updatedOn}{' '}
                <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, locale)}</time>
              </span>
            </>
          ) : null}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleShare}
          aria-label={t.article.share}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-3 font-sans text-xs font-semibold text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <IconShare size={16} />
          <span className="hidden sm:inline">{t.article.share}</span>
        </button>
        <SaveButton slug={post.slug} title={post.title} />
      </div>
    </div>
  );
}
