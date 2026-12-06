'use client';

import Link from 'next/link';
import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { Article } from '@/lib/domain';
import { BRAND } from '@/lib/brand';
import { formatDate } from '@/lib/format';

/**
 * Bloco "Fontes" ao final da matéria (PROMPT Seção 9.2):
 * Lista com selo [ PRIMÁRIA ] ou [ SECUNDÁRIA ], URL e data de acesso.
 * Recolhível: começa aberta, um toque no título oculta a lista inteira.
 */
export function SourcesBox({ post }: { post: Article }) {
  const defaultAccess = formatDate(post.updatedAt ?? post.publishedAt, 'pt-BR');

  return (
    <details
      open
      className="group border-y-2 border-[var(--ink)] bg-[var(--paper-sunk)] p-5 sm:p-6"
    >
      <summary
        aria-labelledby="fontes-primarias-titulo"
        className="flex cursor-pointer list-none items-center justify-between gap-3 select-none [&::-webkit-details-marker]:hidden"
      >
        <span
          id="fontes-primarias-titulo"
          className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]"
        >
          Fontes verificáveis ({post.sources.length})
        </span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]">
          <span className="hidden group-open:block">Ocultar</span>
          <span className="group-open:hidden">Mostrar</span>
          <span aria-hidden="true" className="inline-block transition-transform duration-200 group-open:rotate-90">
            ▸
          </span>
        </span>
      </summary>

      <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-2)]">
        Reportagem por{' '}
        <Link
          href="/equipe"
          className="font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent-editorial)]"
        >
          {post.author}
        </Link>{' '}
        no {BRAND.name}, com apoio editorial de Atlas. Todo dado técnico ou anúncio desta página
        aponta para sua origem direta.
      </p>

      <ol className="mt-4 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
        {post.sources.map((s, idx) => (
          <li key={s.url} className="flex w-full min-w-0 flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
            <div className="min-w-0 flex-1">
              <span className="mr-2 font-mono text-xs text-[var(--ink-3)]">
                [{idx + 1}]
              </span>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full flex-wrap items-center gap-1.5 break-words font-sans text-sm font-medium text-[var(--ink)] underline decoration-[var(--accent-editorial)] underline-offset-4 hover:text-[var(--accent-editorial)]"
              >
                <span className="break-words">{s.name}</span>
                <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
              </a>
              <p className="mt-0.5 break-all font-mono text-[11px] leading-relaxed text-[var(--ink-3)]">
                {s.url} · Acesso em {s.accessedAt ?? defaultAccess}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
              [ {s.type === 'secondary' ? 'SECUNDÁRIA' : 'PRIMÁRIA'} ]
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-3.5 font-mono text-xs text-[var(--ink-3)]">
        Crédito de capa: {post.cover.credit}
        {post.cover.license ? ` (${post.cover.license})` : ''}.{' '}
        <Link href="/sobre" className="text-[var(--ink)] underline underline-offset-4">
          Como trabalhamos →
        </Link>
      </p>
    </details>
  );
}
