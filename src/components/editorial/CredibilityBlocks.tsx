'use client';

import React, { useId, useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import type { FactSheetData, SourceItem } from '@/lib/domain';
import { TextHighlighter } from '@/components/text/TextHighlighter';

/**
 * <Fonte n={1} source={...} /> (PROMPT Seção 9.2):
 * Citação numerada inline; no foco, hover ou clique abre popover acessível
 * com título, veículo, data e link verificável.
 */
export function Fonte({ n, source }: { n: number; source: SourceItem }) {
  const [open, setOpen] = useState(false);
  const popoverId = useId();

  return (
    <span
      className="relative inline-block align-baseline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
            setOpen(false);
          }
        }}
        className="mx-0.5 inline-flex items-center border border-[var(--accent-editorial)] px-1 font-mono text-[11px] font-semibold leading-tight text-[var(--accent-editorial)] hover:bg-[var(--accent-editorial)] hover:text-[var(--on-ember)]"
      >
        [{n}]
      </button>

      {open ? (
        <span
          id={popoverId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 block w-72 -translate-x-1/2 border border-[var(--ink)] bg-[var(--surface-paper)] p-3 text-left font-sans text-xs text-[var(--ink)]"
        >
          <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
            [ {source.type === 'secondary' ? 'SECUNDÁRIA' : 'PRIMÁRIA'} ]
            {source.publisher ? ` · ${source.publisher}` : ''}
          </span>
          <span className="mt-1 block font-semibold leading-snug">{source.name}</span>
          {source.publishedAt || source.accessedAt ? (
            <span className="mt-1 block font-mono text-[10px] text-[var(--ink-3)]">
              {source.publishedAt ? `Publicado: ${source.publishedAt}` : ''}
              {source.publishedAt && source.accessedAt ? ' · ' : ''}
              {source.accessedAt ? `Acesso: ${source.accessedAt}` : ''}
            </span>
          ) : null}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-editorial)] underline underline-offset-4"
          >
            Abrir fonte
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        </span>
      ) : null}
    </span>
  );
}

/**
 * <Contexto title="…"> (PROMPT Seção 9.2):
 * Caixa expansível "Entenda o contexto" sem animação de altura que cause CLS
 * (usa <details> nativo + marca-texto suave --highlight no cabeçalho).
 */
export function Contexto({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="my-7 border-y border-[var(--ink)] bg-[var(--paper-raised)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <TextHighlighter className="text-[var(--ink)]">ENTENDA O CONTEXTO</TextHighlighter>
          <span className="font-sans text-sm font-semibold normal-case tracking-normal text-[var(--ink)]">
            {title}
          </span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[var(--accent-editorial)]" />
      </summary>
      <div className="border-t border-[var(--rule)] px-4 py-4 font-serif text-base leading-relaxed text-[var(--ink-2)]">
        {children}
      </div>
    </details>
  );
}

/**
 * <Ficha> (PROMPT Seção 9.2):
 * Ficha técnica (plataforma, desenvolvedora/estúdio, lançamento, preço, classificação).
 */
export function Ficha({ ficha }: { ficha: FactSheetData }) {
  if (!ficha.items.length) return null;

  return (
    <aside
      aria-label={ficha.title ?? 'Ficha técnica'}
      className="my-8 border border-[var(--ink)] bg-[var(--paper-sunk)]"
    >
      <div className="border-b border-[var(--ink)] px-4 py-2.5">
        <h3 className="m-0 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
          ▸ {ficha.title ?? 'Ficha técnica'}
        </h3>
      </div>
      <dl className="divide-y divide-[var(--rule)]">
        {ficha.items.map((item) => (
          <div
            key={item.label}
            className="grid gap-1 px-4 py-2.5 sm:grid-cols-[170px_1fr] sm:items-baseline"
          >
            <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]">
              {item.label}
            </dt>
            <dd className="m-0 font-sans text-sm text-[var(--ink)]">{item.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
