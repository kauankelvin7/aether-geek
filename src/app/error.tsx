'use client';

import Link from 'next/link';
import React from 'react';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';

/**
 * C18 — Página de erro com retry explícito.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-2xl py-16 sm:py-24">
      <Kicker>ERRO DE RENDERIZAÇÃO</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--ink)]">
        Algo travou ao montar esta página
      </h1>
      <p className="mt-4 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        Ocorreu uma falha inesperada durante o carregamento. Você pode tentar novamente agora ou
        voltar à capa da edição.
      </p>

      <div className="mt-8">
        <Rule variant="double" />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="min-h-[44px] border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)] hover:bg-[var(--accent-editorial)] hover:border-[var(--accent-editorial)] hover:text-[var(--on-ember)]"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center border border-[var(--rule)] px-5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)] hover:border-[var(--ink)]"
        >
          Voltar à capa
        </Link>
      </div>
    </section>
  );
}
