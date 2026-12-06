import { ensurePostsLoaded, loadHomeLayoutConfig, getPublishedPosts } from '@/lib/content';
import { buildHomeEdition } from '@/lib/cms/home-layout';
import { getMostReadPosts } from '@/lib/most-read';
import { HomeLayout } from '@/components/layout/HomeLayout';

export const revalidate = 60;

export default async function HomePage() {
  // Limite 10 (o dobro da seção): folga para a dedup estrita do buildHomeEdition
  // contra lead, review, "Na edição" e Destaques — a seção exibe até 5.
  // Sem métricas no Supabase, getMostReadPosts cai para as mais recentes
  // (source 'recent') e a seção titula "Em alta" em vez de "Mais lidas".
  const mostRead = await getMostReadPosts(10, 30);
  await ensurePostsLoaded();
  const edition = buildHomeEdition(getPublishedPosts(), loadHomeLayoutConfig(), mostRead);
  return <HomeLayout edition={edition} />;
}
