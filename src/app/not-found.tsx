import Link from 'next/link';
import React from 'react';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EDITORIAS_LIST } from '@/lib/editorias';

/**
 * C18 — Página 404 editorial:
 * `[ 404 ] Matéria não encontrada` com texto sóbrio, humor leve e atalho de busca.
 */
export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl py-16 sm:py-24">
      <Kicker>404</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--ink)]">
        Matéria não encontrada
      </h1>
      <p className="mt-4 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        Parece que este cartucho não está no console — ou o endereço mudou de lugar. Use a busca
        abaixo ou volte para a capa da edição.
      </p>

      <div className="mt-8">
        <Rule variant="double" />
      </div>

      <form action="/busca" method="GET" className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="not-found-search" className="sr-only">
          Buscar matérias
        </label>
        <input
          id="not-found-search"
          name="q"
          type="search"
          placeholder="Buscar por título, jogo, filme ou hardware..."
          className="min-h-[46px] flex-1 border border-[var(--ink)] bg-[var(--paper)] px-3.5 font-sans text-sm text-[var(--ink)]"
        />
        <button
          type="submit"
          className="min-h-[46px] border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)] hover:bg-[var(--accent-editorial)] hover:border-[var(--accent-editorial)] hover:text-[var(--on-ember)]"
        >
          Buscar
        </button>
      </form>

      <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.06em]">
        <Link
          href="/"
          className="border border-[var(--ink)] px-4 py-2.5 text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
        >
          ← Voltar à capa
        </Link>
        {EDITORIAS_LIST.map((ed) => (
          <Link
            key={ed.slug}
            href={`/editoria/${ed.slug}`}
            className="border border-[var(--rule)] px-3 py-2.5 text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            {ed.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
