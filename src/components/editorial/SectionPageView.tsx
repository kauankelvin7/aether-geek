'use client';

import Link from 'next/link';
import React from 'react';
import { Rss } from 'lucide-react';
import type { Article, SectionSlug } from '@/lib/domain';
import { EDITORIA_MAP } from '@/lib/editorias';
import { EditoriaPixelIcon } from '@/design-system/icons/EditoriaPixelIcons';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { StoryCard } from './StoryCard';

interface SectionPageViewProps {
  slug: SectionSlug;
  editorialDescription?: string;
  posts: Article[];
}

export function SectionPageView({ slug, editorialDescription, posts }: SectionPageViewProps) {
  const ed = EDITORIA_MAP[slug];
  const description = editorialDescription ?? ed.description;

  return (
    <section className="py-8 sm:py-12">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5">
            <EditoriaPixelIcon slug={slug} size={20} className="text-[var(--accent-editorial)]" />
            <Kicker>{ed.kicker}</Kicker>
          </div>
          <a
            href={`/editoria/${slug}/rss.xml`}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--rule)] px-3 font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <Rss size={13} aria-hidden="true" className="text-[var(--accent-editorial)]" />
            RSS de {ed.label}
          </a>
        </div>

        <h1 className="font-display text-[length:var(--text-h1)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
          {ed.label}
        </h1>
        <p className="max-w-2xl font-serif text-[length:var(--text-lead)] leading-relaxed text-[var(--ink-2)]">
          {description}
        </p>
        <p className="font-mono text-xs text-[var(--ink-3)]">
          {posts.length} {posts.length === 1 ? 'matéria publicada' : 'matérias publicadas'}
        </p>
        <Rule variant="double" />
      </header>

      {posts.length > 0 ? (
        <div className="mt-8 space-y-10">
          {posts[0] ? (
            <div className="border-b border-[var(--rule)] pb-8">
              <StoryCard post={posts[0]} variant="lead" priority headingAs="h2" showSourcesStrip />
            </div>
          ) : null}

          {posts.length > 1 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(1).map((p) => (
                <StoryCard key={p.id} post={p} variant="standard" showSave />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title={`Nenhuma matéria em ${ed.label} ainda`}
            description="As próximas apurações desta editoria aparecerão aqui."
            action={
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center border border-[var(--ink)] px-4 font-mono text-xs uppercase text-[var(--ink)]"
              >
                Voltar à capa
              </Link>
            }
          />
        </div>
      )}
    </section>
  );
}
