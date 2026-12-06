'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Barra de progresso de leitura de 2px em brasa no topo da matéria (Seção 7.1 item 6).
 * Usa CSS `animation-timeline: scroll()` onde há suporte nativo e fallback leve em JS.
 */
export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()')) {
      return;
    }

    let raf = 0;
    const update = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      if (barRef.current) {
        barRef.current.style.setProperty('--read-progress', progress.toFixed(4));
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return <div ref={barRef} aria-hidden="true" className="reading-progress-bar" />;
}
