import type { Metadata } from 'next';
import { getPublishedPosts } from '@/lib/content';
import { SavedListClient } from '@/components/saved/SavedListClient';

export const metadata: Metadata = {
  title: 'Minha Lista (Salvos)',
  description: 'Matérias e reviews salvas localmente no seu navegador para ler depois.',
  robots: { index: false, follow: true },
};

export default function SalvosPage() {
  const posts = getPublishedPosts();
  return <SavedListClient posts={posts} />;
}
