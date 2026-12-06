'use client';

import Link from 'next/link';
import React from 'react';
import { toast } from 'sonner';
import { useConsent } from './ConsentProvider';

/**
 * C15 — Cartão discreto de consentimento LGPD no canto inferior direito:
 * Não ocupa a largura total da tela nem bloqueia a manchete da capa.
 * Nenhum rastreamento ou script de anúncio roda antes do aceite explícito.
 */
export function CookieBanner() {
  const { bannerVisible, acceptAll, rejectNonEssential, setCookieModalOpen } = useConsent();

  if (!bannerVisible) return null;

  return (
    <aside
      id="cookie-consent-banner"
      role="region"
      aria-label="Preferências de privacidade e cookies"
      data-cookie-banner="true"
      className="surface-glass fixed bottom-4 right-4 z-[80] w-[calc(100vw-2rem)] max-w-sm border-2 border-[var(--ink)] p-4"
    >
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
        [ PRIVACIDADE · LGPD ]
      </p>
      <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
        Usamos armazenamento essencial para tema e preferências. Métricas ou anúncios só rodam com
        seu aceite.{' '}
        <Link
          href="/cookies"
          className="font-medium text-[var(--ink)] underline decoration-[var(--accent-editorial)] underline-offset-4"
        >
          Política de Cookies
        </Link>
        .
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            acceptAll();
            toast('Preferências de cookies salvas');
          }}
          className="min-h-[44px] flex-1 border border-[var(--ink)] bg-[var(--ink)] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--on-ink)] hover:bg-[var(--accent-editorial)] hover:border-[var(--accent-editorial)] hover:text-[var(--on-ember)]"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => {
            rejectNonEssential();
            toast('Apenas cookies essenciais ativos');
          }}
          className="min-h-[44px] flex-1 border border-[var(--ink)] bg-[var(--paper)] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)] hover:bg-[var(--paper-alt)]"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => setCookieModalOpen(true)}
          className="min-h-[44px] w-full border border-[var(--rule)] bg-transparent px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          Configurar preferências
        </button>
      </div>
    </aside>
  );
}
