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
 */
export function SourcesBox({ post }: { post: Article }) {
  const defaultAccess = formatDate(post.updatedAt ?? post.publishedAt, 'pt-BR');

  return (
    <aside
      aria-labelledby="fontes-primarias-titulo"
      className="border-y-2 border-[var(--ink)] bg-[var(--paper-sunk)] p-5 sm:p-6"
    >
      <h2
        id="fontes-primarias-titulo"
        className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]"
      >
        ▸ Fontes verificáveis ({post.sources.length})
      </h2>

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
          <li key={s.url} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
            <div className="min-w-0">
              <span className="mr-2 font-mono text-xs text-[var(--ink-3)]">
                [{idx + 1}]
              </span>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[var(--ink)] underline decoration-[var(--accent-editorial)] underline-offset-4 hover:text-[var(--accent-editorial)]"
              >
                <span>{s.name}</span>
                <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
              </a>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--ink-3)]">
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
    </aside>
  );
}
