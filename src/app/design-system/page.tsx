import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { DesignSystemLab } from '@/components/design-system/DesignSystemLab';

export const metadata: Metadata = {
  title: `Design System — ${BRAND.name}`,
  description: 'Documentação interna de tokens, tipografia, utilitários editoriais e laboratório de efeitos.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return <DesignSystemLab />;
}
