import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Jardim Tipográfico',
  description: `Experimento interativo de tipografia generativa do ${BRAND.name}: digite palavras para cultivar hastes, folhas e rosas em Playfair Display e exportar pôsteres 1080×1080.`,
};

export default function JardimPage() {
  return (
    <section className="py-8 sm:py-10">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Kicker>Laboratório Tipográfico</Kicker>
          <h1 className="mt-2 font-display text-[length:var(--text-h1)] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--ink)]">
            Type Garden
          </h1>
          <p className="mt-2 max-w-[65ch] font-serif text-base leading-relaxed text-[var(--ink-2)]">
            Conforme você digita, hastes e rosas brotam das letras. Espaço poda os ramos para que a
            próxima palavra crie um novo canteiro, Backspace murcha e Enter limpa a tela.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.08em]">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center border border-[var(--rule)] px-3.5 text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            ← Capa
          </Link>
          <a
            href="/type-garden.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-3.5 font-semibold text-[var(--on-ink)] transition-colors hover:border-[var(--accent-editorial)] hover:bg-[var(--accent-editorial)] hover:text-[var(--on-ember)]"
          >
            <span>Tela cheia standalone</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </header>

      <Rule variant="double" />

      <div className="mt-6 border border-[var(--ink)] bg-black">
        <iframe
          src="/type-garden.html"
          title="Type Garden — Gerador tipográfico interativo"
          className="block h-[74vh] min-h-[540px] w-full border-0"
        />
      </div>
    </section>
  );
}
