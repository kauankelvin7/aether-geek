import { getHomeEdition } from '@/lib/content';
import { HomeLayout } from '@/components/layout/HomeLayout';

export const revalidate = 60;

export default function HomePage() {
  const edition = getHomeEdition();
  return <HomeLayout edition={edition} />;
}
