import type { Metadata } from 'next';
import { ensurePostsLoaded, getSearchIndex } from '@/lib/content';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { SearchPageClient } from './SearchPageClient';

export const metadata: Metadata = {
  title: 'Busca',
  description: 'Pesquise matérias, reviews e análises no arquivo do Éter Geek agrupadas por editoria.',
};

export default async function BuscaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  await ensurePostsLoaded();
  const index = getSearchIndex();

  return (
    <section className="py-8 sm:py-12">
      <Kicker accent="ember">ARQUIVO EDITORIAL</Kicker>
      <h1 className="mt-2 font-display text-[length:var(--text-h1)] font-black leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
        Buscar no Éter Geek
      </h1>
      <Rule variant="double" className="mt-5" />
      <SearchPageClient index={index} initialQuery={q ?? ''} />
    </section>
  );
}
