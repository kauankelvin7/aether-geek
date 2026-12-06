'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { PixelEffectName } from '@/lib/pixelfx/runner';

export interface PixelBurstProps {
  effect: PixelEffectName;
  /** Incremente este número (> 0) para disparar o micro-efeito one-shot (~450ms). */
  trigger: number;
  /** Tamanho visual em px (canvas interno permanece 48x48 com image-rendering: pixelated). */
  displaySize?: number;
  className?: string;
}

/**
 * Micro-recompensa tátil baseada em patch-gg/pixelfx (MIT, zero dependências — Bloco D.1):
 * - <canvas> minúsculo (48x48) escalado com image-rendering: pixelated e pointer-events: none.
 * - Paleta editorial da marca (#1A1A1A, #8C2D19, #D94E1F, #F28C52, #F9F7F2).
 * - Import dinâmico sob demanda (não infla o bundle inicial).
 * - Executa uma única vez (~450ms), limpa o canvas e encerra requestAnimationFrame ao final.
 * - Completamente desabilitado sob prefers-reduced-motion: reduce.
 */
export function PixelBurst({
  effect,
  trigger,
  displaySize = 48,
  className = '',
}: PixelBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'idle' | 'playing' | 'done'>('idle');

  useEffect(() => {
    if (trigger <= 0) return;

    // Respeita rigorosamente prefers-reduced-motion: reduce
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setState('idle');
      return;
    }

    let cancelled = false;
    let rafId = 0;

    async function runBurst() {
      const { createPixelEffectSession } = await import('@/lib/pixelfx/runner');
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const session = createPixelEffectSession(effect);
      canvas.width = session.width;
      canvas.height = session.height;
      const imageData = ctx.createImageData(session.width, session.height);

      setState('playing');
      let lastTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const dt = now - lastTime;
        lastTime = now;

        const finished = session.step(dt, imageData.data);
        if (finished) {
          ctx.clearRect(0, 0, session.width, session.height);
          setState('done');
          rafId = 0;
          return;
        }

        ctx.putImageData(imageData, 0, 0);
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    }

    runBurst();

    return () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [effect, trigger]);

  return (
    <canvas
      ref={canvasRef}
      width={48}
      height={48}
      aria-hidden="true"
      data-pixelfx-effect={effect}
      data-pixelfx-state={state}
      style={{
        width: `${displaySize}px`,
        height: `${displaySize}px`,
        imageRendering: 'pixelated',
      }}
      className={`pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 ${
        state === 'playing' ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
