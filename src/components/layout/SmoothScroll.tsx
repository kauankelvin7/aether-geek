'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { isMotionReduced } from '@/lib/motion';

const LenisCtx = createContext<Lenis | null>(null);

export function useLenis(): Lenis | null {
  return useContext(LenisCtx);
}

/**
 * Provedor global único de scroll suave (PROMPT Seção 7.3):
 * - Lenis acoplado ao relógio do GSAP + ScrollTrigger (importando só core + ScrollTrigger)
 * - Em dispositivos touch/pointer coarse preserva rolagem nativa 120Hz (0 kB de overhead mobile)
 * - Respeita movimento reduzido em duas camadas (sistema + toggle manual do rodapé)
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    let instance: Lenis | null = null;
    let tickFn: ((time: number) => void) | null = null;
    let gsapRef: typeof import('gsap').gsap | null = null;
    let cancelled = false;

    const teardown = () => {
      if (gsapRef && tickFn) {
        gsapRef.ticker.remove(tickFn);
      }
      if (instance) {
        instance.destroy();
        instance = null;
      }
      tickFn = null;
      setLenis(null);
    };

    const init = async () => {
      teardown();
      if (isMotionReduced()) return;
      // Em mobile/touch nativo (pointer: coarse), preserva inércia nativa do SO e zera TBT extra
      if (window.matchMedia('(pointer: coarse)').matches) return;

      try {
        const [{ default: LenisCtor }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled || isMotionReduced()) return;
        gsap.registerPlugin(ScrollTrigger);

        const l = new LenisCtor({
          autoRaf: false,
          anchors: true,
          stopInertiaOnNavigate: true,
        });

        l.on('scroll', ScrollTrigger.update);
        const tick = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        instance = l;
        tickFn = tick;
        gsapRef = gsap;
        setLenis(l);

        if (document.fonts?.ready) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }
      } catch {
        // Fallback nativo silencioso
      }
    };

    void init();

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      void init();
    };
    mql.addEventListener?.('change', onMotionChange);
    window.addEventListener('aether-motion-change', onMotionChange);

    return () => {
      cancelled = true;
      mql.removeEventListener?.('change', onMotionChange);
      window.removeEventListener('aether-motion-change', onMotionChange);
      teardown();
    };
  }, []);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (lenis && !window.location.hash) {
        lenis.scrollTo(0, { immediate: true });
      }
    }
  }, [pathname, lenis]);

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>;
}
