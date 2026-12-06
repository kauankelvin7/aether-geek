import React from 'react';
import type { TimelineEntry } from '@/lib/domain';

/**
 * Bloco Timeline (PROMPT Seção 9.3):
 * Linha do tempo editorial vertical com marcos cronológicos.
 */
export function EditorialTimeline({
  title,
  items,
}: {
  title?: string;
  items: TimelineEntry[];
}) {
  if (!items.length) return null;

  return (
    <section
      aria-label={title ?? 'Linha do tempo'}
      className="my-8 border-y-2 border-[var(--ink)] bg-[var(--paper-raised)] px-5 py-6"
    >
      <h3 className="m-0 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
        ▸ {title ?? 'Linha do tempo'}
      </h3>

      <ol className="mt-5 list-none space-y-5 border-l-2 border-[var(--rule)] pl-5">
        {items.map((item, idx) => (
          <li key={`${item.date}-${idx}`} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[25px] top-1.5 block h-2.5 w-2.5 border border-[var(--ink)] bg-[var(--accent-editorial)]"
            />
            <p className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
              {item.date}
            </p>
            <p className="mt-0.5 mb-0 font-display text-lg font-bold leading-snug text-[var(--ink)]">
              {item.title}
            </p>
            <p className="mt-1 mb-0 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
              {item.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
