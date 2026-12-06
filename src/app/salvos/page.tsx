import type { Metadata } from 'next';
import { ensurePostsLoaded, getPublishedPosts } from '@/lib/content';
import { SavedListClient } from '@/components/saved/SavedListClient';

export const metadata: Metadata = {
  title: 'Minha Lista (Salvos)',
  description: 'Matérias e reviews salvas localmente no seu navegador para ler depois.',
  robots: { index: false, follow: true },
};

export default async function SalvosPage() {
  await ensurePostsLoaded();
  const posts = getPublishedPosts();
  return <SavedListClient posts={posts} />;
}
