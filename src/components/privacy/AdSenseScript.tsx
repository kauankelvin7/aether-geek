'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { getAdSenseClientId, isAdAllowedOnPath } from '@/lib/adsense';
import { useConsent } from './ConsentProvider';

const ADSENSE_SCRIPT_ID = 'aether-adsense-loader';

/**
 * Carregador condicional do Google AdSense respeitando Consent Mode v2 (P3.1 / P3.2):
 * Só injeta o script pagead2.googlesyndication.com quando:
 * 1) NEXT_PUBLIC_ADSENSE_CLIENT_ID estiver configurado com ca-pub válido;
 * 2) O usuário conceder consentimento de publicidade;
 * 3) A rota atual não estiver na lista de páginas excluídas (/privacidade, /cookies, /salvos, etc.).
 */
export function AdSenseScript() {
  const pathname = usePathname();
  const { consent } = useConsent();

  useEffect(() => {
    const clientId = getAdSenseClientId();
    if (!clientId) return;
    if (!consent?.advertising) return;
    if (!isAdAllowedOnPath(pathname)) return;
    if (document.getElementById(ADSENSE_SCRIPT_ID)) return;

    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    document.head.appendChild(script);
  }, [consent?.advertising, pathname]);

  return null;
}
