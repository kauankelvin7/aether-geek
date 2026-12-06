'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { isMotionReduced } from '@/lib/motion';

const GLYPHS = '█▓▒░/<>[]01#*';

export interface DecryptedTextProps {
  text: string;
  /** Duração total da decodificação em ms (curta e seca para ritmo jornalístico). */
  durationMs?: number;
  className?: string;
}

/**
 * DecryptedText (inspirado em React Bits):
 * Decodificação sequencial em monoespaço da esquerda para a direita ao passar o mouse.
 * Mantém o texto literal intacto em SSR, testes e Movimento Reduzido.
 */
export function DecryptedText({ text, durationMs = 210, className = '' }: DecryptedTextProps) {
  const [display, setDisplay] = useState(text);
  const [scrambling, setScrambling] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const trigger = useCallback(() => {
    if (scrambling || isMotionReduced()) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;

    const chars = Array.from(text);
    const totalSteps = Math.max(4, Math.min(10, chars.length + 2));
    const stepMs = Math.max(22, Math.round(durationMs / totalSteps));
    let step = 0;

    setScrambling(true);
    if (timerRef.current) window.clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      step += 1;
      const revealedCount = Math.floor((step / totalSteps) * chars.length);
      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealedCount) return ch;
          return GLYPHS[(idx * 7 + step * 3) % GLYPHS.length];
        })
        .join('');

      if (step >= totalSteps) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setDisplay(text);
        setScrambling(false);
      } else {
        setDisplay(next);
      }
    }, stepMs);
  }, [durationMs, scrambling, text]);

  return (
    <span
      onPointerEnter={trigger}
      aria-label={scrambling ? text : undefined}
      className={className}
    >
      {scrambling ? <span aria-hidden="true">{display}</span> : text}
    </span>
  );
}
