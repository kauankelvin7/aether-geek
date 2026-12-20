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
import { useConsent } from '../privacy/ConsentProvider';

export interface AdSlotProps {
  placement: AdPlacement;
  slotId?: string;
  className?: string;
}

/**
 * C16 — AdSlot preparado para monetização futura com CLS = 0:
 * - Desligado por padrão; só renderiza se NEXT_PUBLIC_ADS=on ou NEXT_PUBLIC_ADSENSE_CLIENT_ID estiver válido.
 * - Aspect-ratio / altura mínima reservados e rótulo discreto "Publicidade".
 * - Nenhuma rede de anúncios carregada sem consentimento explícito e clientId configurado.
 */
export function AdSlot({ placement, slotId, className = '' }: AdSlotProps) {
  const pathname = usePathname();
  const { consent } = useConsent();
  const pushedRef = useRef(false);

  const spec = AD_SLOT_SPECS[placement];
  const clientId = getAdSenseClientId();
  const adsFlagOn = process.env.NEXT_PUBLIC_ADS === 'on';
  const allowed = shouldRenderAdSlot(pathname, clientId ?? (adsFlagOn ? 'preview' : null));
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
      // Falha silenciosa
    }
  }, [allowed, clientId, resolvedSlot, consent?.advertising]);

  // Sem consentimento de publicidade o slot nem entra: caixa vazia reservada
  // só polui a leitura e nunca preenche. Com consentimento, a reserva
  // anti-CLS continua valendo.
  if (!allowed) return null;
  if (clientId && !consent?.advertising) return null;

  return (
    <aside
      aria-label="Espaço publicitário"
      data-ad-placement={placement}
      className={`ad-slot-wrapper border border-[var(--rule)] bg-[var(--paper-sunk)] px-3 py-3 text-center ${className}`}
    >
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
        Publicidade
      </p>
      <div
        className="flex w-full items-center justify-center"
        style={{ minHeight: `${spec.minHeightPx}px` }}
      >
        {clientId ? (
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: `${spec.minHeightPx}px` }}
            data-ad-client={clientId}
            {...(resolvedSlot ? { 'data-ad-slot': resolvedSlot } : {})}
            data-ad-format={spec.format}
            {...(spec.layout ? { 'data-ad-layout': spec.layout } : {})}
            {...(spec.fullWidthResponsive ? { 'data-full-width-responsive': 'true' } : {})}
          />
        ) : (
          <span className="font-mono text-xs text-[var(--ink-3)]">
            Espaço reservado ({placement})
          </span>
        )}
      </div>
    </aside>
  );
}
