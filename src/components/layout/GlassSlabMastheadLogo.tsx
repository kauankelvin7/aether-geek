'use client';

import React, { useEffect, useState } from 'react';
import { GlassSlabLogo } from '@/components/reactdrops/glass-slab-logo';
import { Monogram } from '@/design-system/ui/Monogram';
import { FORM_LOGO_PATHS } from '@/lib/brand-logo';

/**
 * Wrapper editorial para o ReactDrops GlassSlabLogo no Masthead Desktop (Bloco C):
 * - Harmonizado ao papel #F9F7F2 (ou modo escuro #101014) e accent #D94E1F.
 * - Renderiza o monograma vetorial por baixo até o primeiro frame WebGL ficar pronto (CLS = 0).
 */
export default function GlassSlabMastheadLogo() {
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const explicit = document.documentElement.dataset.theme;
      if (explicit === 'dark' || explicit === 'light') {
        setDark(explicit === 'dark');
      } else {
        setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
    };
    syncTheme();
    window.addEventListener('aether-theme-change', syncTheme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', syncTheme);
    return () => {
      window.removeEventListener('aether-theme-change', syncTheme);
      mq.removeEventListener?.('change', syncTheme);
    };
  }, []);

  return (
    <span
      data-masthead-glass-logo="true"
      className="relative inline-flex h-[56px] w-[56px] shrink-0 items-center justify-center overflow-hidden"
    >
      {!ready ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Monogram size={48} decorative />
        </span>
      ) : null}
      <GlassSlabLogo
        logo={FORM_LOGO_PATHS.monogramSvg}
        height={56}
        slabs={12}
        logoScale={0.86}
        backgroundColor="transparent"
        lightColor={dark ? '#18181F' : '#F9F7F2'}
        colors={dark ? ['#F28C52', '#D94E1F', '#EDE8DC'] : ['#D94E1F', '#B3361A', '#262321']}
        reflectivity={0.55}
        density={0.9}
        exposure={1.05}
        clearGlass={false}
        oilFinish="none"
        aria-label="Éter Geek"
        onReady={() => setReady(true)}
        className="h-[56px] w-[56px]"
      />
    </span>
  );
}
