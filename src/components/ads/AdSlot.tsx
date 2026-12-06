'use client';

import { usePathname } from 'next/navigation';
import React, { useEffect, useRef } from 'react';
import {
  AD_SLOT_SPECS,
  getAdSenseClientId,
  getAdSenseSlotId,
  shouldRenderAdSlot,
  type AdPlacement,
} from '@/lib/adsense';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useConsent } from '../privacy/ConsentProvider';

export interface AdSlotProps {
  placement: AdPlacement;
  slotId?: string;
  className?: string;
}

/**
 * Componente editorial <AdSlot /> (P3.1):
 * - Reserva altura mínima compatível com o formato (CLS ≈ 0).
 * - Rótulo discreto centralizado PUBLICIDADE / ADVERTISEMENT em fonte monoespaçada.
 * - Nunca inicializa <ins> com display: none antes da requisição.
 * - Colapso oficial quando data-ad-status="unfilled" ocultando o wrapper pai via CSS :has().
 * - Nunca renderiza em páginas legais/utilitárias (/privacidade, /cookies, /salvos, /sobre, /contato).
 * - Seguro quando NEXT_PUBLIC_ADSENSE_CLIENT_ID não está definido (zero erro de console).
 */
export function AdSlot({ placement, slotId, className = '' }: AdSlotProps) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { consent } = useConsent();
  const pushedRef = useRef(false);

  const spec = AD_SLOT_SPECS[placement];
  const clientId = getAdSenseClientId();
  const allowed = shouldRenderAdSlot(pathname, clientId);
  const resolvedSlot = slotId ?? getAdSenseSlotId(placement);

  useEffect(() => {
    if (!allowed || !clientId || !resolvedSlot || !consent?.advertising || pushedRef.current) {
      return;
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Falha silenciosa caso o script ainda não esteja disponível
    }
  }, [allowed, clientId, resolvedSlot, consent?.advertising]);

  if (!allowed) return null;

  return (
    <aside
      aria-label={t.ads.regionAria}
      data-ad-placement={placement}
      className={`ad-slot-wrapper border border-[var(--rule)] bg-[var(--surface-elevated)] px-3 py-3 text-center ${className}`}
    >
      <p className="mb-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--ink-3)]">
        {t.ads.label}
      </p>
      <div
        className="flex w-full items-center justify-center"
        style={{ minHeight: `${spec.minHeightPx}px` }}
      >
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: `${spec.minHeightPx}px` }}
          {...(clientId ? { 'data-ad-client': clientId } : {})}
          {...(resolvedSlot ? { 'data-ad-slot': resolvedSlot } : {})}
          data-ad-format={spec.format}
          {...(spec.layout ? { 'data-ad-layout': spec.layout } : {})}
          {...(spec.fullWidthResponsive ? { 'data-full-width-responsive': 'true' } : {})}
        />
      </div>
    </aside>
  );
}
