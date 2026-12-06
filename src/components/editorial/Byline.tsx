'use client';

import Link from 'next/link';
import React from 'react';
import { Copy, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Article } from '@/lib/domain';
import { BRAND } from '@/lib/brand';
import { formatDate } from '@/lib/format';
import SaveButton from '../SaveButton';

/**
 * Byline editorial completa (PROMPT Seção 9.1):
 * autor, publicado em, atualizado em (quando aplicável), tempo de leitura,
 * compartilhar (Copiar link, Web Share API, WhatsApp, Bluesky/X) e Salvar.
 */
export function Byline({ post }: { post: Article }) {
  const published = formatDate(post.publishedAt, 'pt-BR');
  const hasUpdate = post.updatedAt && post.updatedAt !== post.publishedAt;
  const updated = hasUpdate ? formatDate(post.updatedAt, 'pt-BR') : null;
  const shareUrl = `${BRAND.url}/materia/${post.slug}`;
  const shareText = `${post.title} — ${BRAND.name}`;

  async function copyLink() {
    const url = typeof window !== 'undefined' ? window.location.href : shareUrl;
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copiado para a área de transferência');
    } catch {
      toast('Não foi possível copiar automaticamente');
    }
  }

  async function nativeShare() {
    const url = typeof window !== 'undefined' ? window.location.href : shareUrl;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: post.title, text: post.subtitle, url });
        return;
      } catch {
        // usuário cancelou ou não suportado
      }
    }
    await copyLink();
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const blueskyHref = `https://bsky.app/intent/compose?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const xHref = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="flex flex-col gap-3 border-y border-[var(--rule)] py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1 font-mono text-xs text-[var(--ink-3)]">
        <p>
          Por{' '}
          <Link
            href="/equipe"
            className="font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent-editorial)]"
          >
            {post.author}
          </Link>{' '}
          · <time dateTime={post.publishedAt}>{published}</time> · {post.readTimeMinutes} min de
          leitura
        </p>
        {updated ? (
          <p className="text-[11px]">
            Atualizado em <time dateTime={post.updatedAt}>{updated}</time>
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={copyLink}
          aria-label="Copiar link da matéria"
          data-track-type="share_click"
          data-slug={post.slug}
          data-target="copiar"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <Copy size={13} aria-hidden="true" />
          <span>Copiar</span>
        </button>

        <button
          type="button"
          onClick={nativeShare}
          aria-label="Compartilhar matéria"
          data-track-type="share_click"
          data-slug={post.slug}
          data-target="nativo"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <Share2 size={13} aria-hidden="true" />
          <span className="hidden sm:inline">Compartilhar</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartilhar no WhatsApp"
          data-track-type="share_click"
          data-slug={post.slug}
          data-target="whatsapp"
          className="inline-flex min-h-[38px] items-center border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          WhatsApp
        </a>

        <a
          href={blueskyHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartilhar no Bluesky"
          data-track-type="share_click"
          data-slug={post.slug}
          data-target="bluesky"
          className="inline-flex min-h-[38px] items-center border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          Bluesky
        </a>

        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartilhar no X"
          data-track-type="share_click"
          data-slug={post.slug}
          data-target="x"
          className="inline-flex min-h-[38px] items-center border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          X
        </a>

        <SaveButton slug={post.slug} title={post.title} compact={false} />
      </div>
    </div>
  );
}
