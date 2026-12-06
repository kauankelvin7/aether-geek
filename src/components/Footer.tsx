'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { BRAND } from '@/lib/brand';
import { EDITORIAS_LIST } from '@/lib/editorias';
import { Rule } from '@/design-system/ui/Rule';
import {
  getSavedMotionPreference,
  setMotionPreference,
  type MotionPreference,
} from '@/lib/motion';
import { useConsent } from './privacy/ConsentProvider';
import { useLenis } from './layout/SmoothScroll';
import { TextHighlighter } from './text/TextHighlighter';

/**
 * C13 — Rodapé editorial ("Edição Diária"):
 * - Wordmark ASCII em <pre aria-hidden> + título real oculto (sr-only)
 * - 4 colunas: Editorias, Institucional, Legal & Privacidade, Feed & Movimento
 * - Toggle persistido "Movimento: Normal / Reduzido" (camada manual — Seção 7.4)
 * - Botão "Voltar ao topo" via Lenis
 */
export default function Footer() {
  const { setCookieModalOpen, bannerVisible } = useConsent();
  const lenis = useLenis();
  const [motion, setMotion] = useState<MotionPreference>('normal');

  useEffect(() => {
    setMotion(getSavedMotionPreference());
    const onSync = () => setMotion(getSavedMotionPreference());
    window.addEventListener('aether-motion-change', onSync);
    return () => window.removeEventListener('aether-motion-change', onSync);
  }, []);

  function toggleMotion() {
    const next: MotionPreference = motion === 'reduced' ? 'normal' : 'reduced';
    setMotionPreference(next);
    setMotion(next);
  }

  function scrollToTop() {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: motion === 'reduced' ? 'auto' : 'smooth' });
    }
  }

  return (
    <footer
      id="site-footer"
      className={`mt-20 bg-[var(--surface-paper)] ${bannerVisible ? 'pb-60 sm:pb-52' : ''}`}
    >
      <div className="wrap">
        <Rule variant="double" />
      </div>

      {/* Topo do rodapé: Wordmark ASCII + tagline + voltar ao topo */}
      <div className="wrap border-b border-[var(--rule)] py-8">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className="sr-only">{BRAND.name}</h2>
            <pre aria-hidden="true" className="ascii-sig text-[var(--ink)]">
              {BRAND.asciiWordmark}
            </pre>
            <p className="mt-3 font-serif text-sm italic text-[var(--ink-2)]">
              <TextHighlighter>{BRAND.tagline}</TextHighlighter>
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--rule)] px-3.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <ArrowUp size={14} aria-hidden="true" />
            Voltar ao topo
          </button>
        </div>
      </div>

      {/* 4 Colunas editoriais */}
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <nav aria-label="Editorias">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
            ▸ Editorias
          </h3>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            {EDITORIAS_LIST.map((s) => (
              <li key={s.slug} className="flex items-baseline gap-2">
                <Link
                  href={`/editoria/${s.slug}`}
                  className="text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                >
                  {s.label}
                </Link>
                <a
                  href={`/editoria/${s.slug}/rss.xml`}
                  className="font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[var(--ink-3)] transition-colors hover:text-[var(--accent-editorial)]"
                >
                  RSS
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Institucional">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
            ▸ Institucional
          </h3>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            <li>
              <Link href="/sobre" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Sobre e política editorial
              </Link>
            </li>
            <li>
              <Link href="/equipe" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Equipe e autoria
              </Link>
            </li>
            <li>
              <Link href="/correcoes" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Registro de correções
              </Link>
            </li>
            <li>
              <Link href="/contato" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Contato ({BRAND.email})
              </Link>
            </li>
            <li>
              <Link href="/contribua" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Envie sua pauta
              </Link>
            </li>
            <li>
              <Link href="/jardim" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Jardim Tipográfico (Lab)
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Legal e Privacidade">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
            ▸ Legal &amp; LGPD
          </h3>
          <ul className="mt-4 space-y-2.5 font-sans text-sm">
            <li>
              <Link href="/privacidade" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Política de Cookies
              </Link>
            </li>
            <li>
              <Link href="/termos" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Termos de Uso
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="text-left text-[var(--ink-2)] underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)] hover:decoration-[var(--accent-editorial)]"
              >
                Preferências de Cookies
              </button>
            </li>
            <li>
              <Link href="/acessibilidade" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Acessibilidade
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-4">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
            ▸ Redes &amp; Preferências
          </h3>
          <ul className="space-y-2.5 font-sans text-sm">
            <li>
              <a
                href={BRAND.socials.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                Instagram ({BRAND.socials.instagram.handle})
                <ArrowUpRight size={13} aria-hidden="true" className="text-[var(--accent-editorial)]" />
              </a>
            </li>
            <li>
              <a
                href={BRAND.socials.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                LinkedIn ({BRAND.socials.linkedin.handle})
                <ArrowUpRight size={13} aria-hidden="true" className="text-[var(--accent-editorial)]" />
              </a>
            </li>
            <li>
              <a
                href={BRAND.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                GitHub ({BRAND.socials.github.handle})
                <ArrowUpRight size={13} aria-hidden="true" className="text-[var(--accent-editorial)]" />
              </a>
            </li>
            <li>
              <a
                href="/rss.xml"
                className="inline-flex items-center gap-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                RSS (todas as matérias)
                <ArrowUpRight size={13} aria-hidden="true" className="text-[var(--accent-editorial)]" />
              </a>
            </li>
            <li>
              <Link href="/busca" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Busca completa
              </Link>
            </li>
            <li>
              <Link href="/salvos" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
                Matérias salvas
              </Link>
            </li>
          </ul>

          {/* Controle manual de movimento (PROMPT Seção 7.4 / C13) */}
          <div className="border-t border-[var(--rule)] pt-4">
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={motion === 'reduced'}
              data-motion-toggle="true"
              className="inline-flex min-h-[40px] w-full items-center justify-between border border-[var(--rule)] bg-[var(--paper-raised)] px-3 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              <span>Movimento:</span>
              <span className="font-semibold uppercase text-[var(--accent-editorial)]">
                {motion === 'reduced' ? 'Reduzido' : 'Normal'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--rule)] py-5">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[var(--ink-3)]">
          <span>© 2026 {BRAND.name}. Todos os direitos reservados.</span>
          <span>{BRAND.subTagline}</span>
        </div>
      </div>
    </footer>
  );
}
