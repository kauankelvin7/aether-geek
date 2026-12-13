import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/content';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // As rotas de imagem precisam ser rastreáveis: o og:image das
      // matérias vive em /api/covers/<slug> (base64 no banco) e o card
      // reserva em /api/og. Sem o allow específico, o Disallow de /api/
      // bloqueava o Googlebot de buscar a imagem (Discover/og:image).
      // Regra mais específica vence a genérica no protocolo robots.
      allow: ['/', '/api/covers/', '/api/og'],
      disallow: ['/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
