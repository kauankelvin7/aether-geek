'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BRAND } from '@/lib/brand';
import { EDITORIAS_LIST } from '@/lib/editorias';
import { PRIMITIVES, contrastRatio } from '@/design-system/tokens';
import { EditoriaPixelIcon } from '@/design-system/icons/EditoriaPixelIcons';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { Monogram } from '@/design-system/ui/Monogram';
import { Skeleton } from '@/design-system/ui/Skeleton';
import { TypeGardenCanvas } from '@/components/fx/TypeGardenCanvas';
import { TextHighlighter } from '@/components/text/TextHighlighter';
import { useLenis } from '@/components/layout/SmoothScroll';
import { isMotionReduced } from '@/lib/motion';

const COLOR_ROWS = [
  { token: '--paper', light: PRIMITIVES.paperLight, dark: PRIMITIVES.paperDark, role: 'Fundo principal' },
  { token: '--paper-raised', light: PRIMITIVES.paperLightRaised, dark: PRIMITIVES.paperDarkRaised, role: 'Superfícies elevadas' },
  { token: '--paper-alt', light: PRIMITIVES.paperLightAlt, dark: PRIMITIVES.paperDarkAlt, role: 'Painéis e caixas' },
  { token: '--paper-sunk', light: PRIMITIVES.paperLightSunk, dark: PRIMITIVES.paperDarkSunk, role: 'Review da Semana, faixas, skeletons' },
  { token: '--ink', light: PRIMITIVES.inkLight, dark: PRIMITIVES.inkDark, role: 'Texto principal / régua forte' },
  { token: '--ink-2', light: PRIMITIVES.inkLight2, dark: PRIMITIVES.inkDark2, role: 'Texto secundário / dek' },
  { token: '--ink-3', light: PRIMITIVES.inkLight3, dark: PRIMITIVES.inkDark3, role: 'Metadados, datas, créditos' },
  { token: '--accent', light: PRIMITIVES.emberLight, dark: PRIMITIVES.emberDark, role: 'Acento editorial único' },
  { token: '--phosphor', light: PRIMITIVES.emberLight, dark: PRIMITIVES.phosphorDark, role: 'Acentos pixel no modo escuro (nunca texto longo)' },
  { token: '--rule', light: PRIMITIVES.ruleLight, dark: PRIMITIVES.ruleDark, role: 'Filetes finos 1px (decorativos)' },
];

const EFFECT_BENCHMARKS = [
  {
    id: 'A',
    name: 'Nameplate composto (GSAP SplitText)',
    weight: '4.8 kB gz (lazy) + gsap core',
    impact: '0 ms LCP (texto HTML já visível); 1× por sessão',
    status: 'Aprovado',
  },
  {
    id: 'B',
    name: 'Capa que resolve (CSS Bayer 4×4)',
    weight: '0.4 kB CSS puro (0 kB JS)',
    impact: '0 ms LCP (<img> priority visível no 1º frame)',
    status: 'Aprovado',
  },
  {
    id: 'C',
    name: 'Teletipo vivo (CSS Marquee + lenis.velocity)',
    weight: '0.6 kB JS + Lenis 9.7 kB gz',
    impact: '60 fps transform-only; pausável (WCAG 2.2.2)',
    status: 'Aprovado',
  },
  {
    id: 'D',
    name: 'Placar da Review (20 blocos em steps)',
    weight: '1.1 kB JS (rAF steps, zero canvas)',
    impact: '0 ms LCP; dispara ao entrar na viewport',
    status: 'Aprovado',
  },
  {
    id: 'E',
    name: 'Barra de leitura em 20 segmentos',
    weight: '0.9 kB JS sincronizado ao scroll',
    impact: 'CLS = 0; GPU opacity/color por bloco',
    status: 'Aprovado',
  },
];

export function DesignSystemLab() {
  const lenis = useLenis();
  const [velocity, setVelocity] = useState(0);
  const [scoreDemo, setScoreDemo] = useState(9.5);
  const [blocksDemo, setBlocksDemo] = useState(19);
  const [coverKey, setCoverKey] = useState(0);
  const [splitKey, setSplitKey] = useState(0);
  const [readingSegs, setReadingSegs] = useState(12);
  const nameplateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lenis) return;
    const onScroll = () => setVelocity(Number(lenis.velocity.toFixed(2)));
    lenis.on('scroll', onScroll);
    return () => {
      lenis.off('scroll', onScroll);
    };
  }, [lenis]);

  async function replaySplitText() {
    setSplitKey((k) => k + 1);
    const el = nameplateRef.current;
    if (!el || isMotionReduced()) return;
    const { gsap, SplitText } = await import('@/lib/gsap');
    const split = SplitText.create(el, { type: 'chars', mask: 'chars' });
    gsap.fromTo(
      split.chars,
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.03,
        ease: 'steps(6)',
        onComplete: () => split.revert(),
      },
    );
  }

  function replayScoreSteps() {
    if (isMotionReduced()) {
      setScoreDemo(9.5);
      setBlocksDemo(19);
      return;
    }
    let step = 0;
    const totalSteps = 10;
    const timer = window.setInterval(() => {
      step += 1;
      const ratio = step / totalSteps;
      setScoreDemo(Number((9.5 * ratio).toFixed(1)));
      setBlocksDemo(Math.round(19 * ratio));
      if (step >= totalSteps) window.clearInterval(timer);
    }, 55);
  }

  return (
    <div className="space-y-14 py-10">
      <header className="space-y-4">
        <Kicker>DESIGN SYSTEM · INTERNO (NOINDEX)</Kicker>
        <div className="flex flex-wrap items-center gap-4">
          <Monogram size={44} />
          <h1 className="font-display text-[length:var(--text-h1)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
            {BRAND.name} — Edição Diária
          </h1>
        </div>
        <p className="max-w-reading font-serif text-[length:var(--text-lead)] text-[var(--ink-2)]">
          Tokens reais, tipografia editorial, linguagem pixel e laboratório isolado dos 5 momentos
          assinatura (Critério 5.1 do Adendo 01).
        </p>
        <Rule variant="double" />
      </header>

      {/* 1. Paleta e contrastes */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
          ▸ 01. Paleta semântica e contraste WCAG 2.2 AA
        </h2>
        <div className="overflow-x-auto border border-[var(--rule)]">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b-2 border-[var(--ink)] bg-[var(--paper-sunk)]">
                <th className="p-3">Token</th>
                <th className="p-3">Claro (Papel)</th>
                <th className="p-3">Escuro (Noite)</th>
                <th className="p-3">Contraste s/ fundo</th>
                <th className="p-3">Papel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {COLOR_ROWS.map((row) => {
                const cLight = contrastRatio(row.light, PRIMITIVES.paperLight);
                const cDark = contrastRatio(row.dark, PRIMITIVES.paperDark);
                return (
                  <tr key={row.token}>
                    <td className="p-3 font-semibold text-[var(--ink)]">{row.token}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-4 w-4 border border-[var(--ink)]"
                          style={{ backgroundColor: row.light }}
                        />
                        {row.light}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-4 w-4 border border-[var(--ink)]"
                          style={{ backgroundColor: row.dark }}
                        />
                        {row.dark}
                      </span>
                    </td>
                    <td className="p-3 text-[var(--ink-2)]">
                      {row.token.startsWith('--paper') || row.token === '--rule'
                        ? 'superfície / decorativo'
                        : `${cLight}:1 / ${cDark}:1`}
                    </td>
                    <td className="p-3 font-sans text-[var(--ink-2)]">{row.role}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Tipografia */}
      <section className="space-y-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
          ▸ 02. Escala tipográfica (Newsreader + Geist + Geist Mono + Pixelify Sans)
        </h2>
        <div className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--paper-raised)] p-6">
          <div className="pb-4">
            <span className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              Masthead · Newsreader Display
            </span>
            <p className="mt-1 font-display text-[length:var(--text-masthead)] font-bold uppercase leading-none tracking-[0.08em]">
              {BRAND.uppercaseName}
            </p>
          </div>
          <div className="py-4">
            <span className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              H1 · Newsreader (opsz alto)
            </span>
            <p className="mt-1 font-display text-[length:var(--text-h1)] font-bold leading-[1.08] tracking-[-0.02em]">
              GTA VI: o retorno a Vice City e a nova era dos mundos abertos
            </p>
          </div>
          <div className="py-4">
            <span className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              Corpo · Newsreader (18px / lh 1.72 / 67ch)
            </span>
            <p className="mt-1 max-w-reading font-serif text-[length:var(--text-body)] leading-[1.72] text-[var(--ink)]">
              Contexto, fontes primárias e zero clickbait. O desenho tipográfico privilegia a
              leitura longa sem ruído visual, com réguas de jornal e acentos precisos de cartucho.
            </p>
          </div>
          <div className="grid gap-4 pt-4 sm:grid-cols-2">
            <div>
              <span className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
                Mono · Geist Mono (Kickers e Meta)
              </span>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em]">
                POR ATLAS · 06 DE DEZEMBRO DE 2026 · 8 MIN DE LEITURA
              </p>
            </div>
            <div>
              <span className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
                Pixel · Pixelify Sans (Numerais e Notas — preload: false)
              </span>
              <p className="mt-1 font-pixel text-3xl font-bold text-[var(--accent-editorial)]">
                01 · 02 · 03 · 9,5 /10
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Utilitários e ícones 16x16 */}
      <section className="space-y-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
          ▸ 03. Utilitários editoriais e ícones pixel 16×16 das 5 editorias
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-3 border border-[var(--rule)] p-5">
            <p className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              Kickers interativos (passe o mouse)
            </p>
            <div className="flex flex-wrap gap-3">
              {EDITORIAS_LIST.map((ed) => (
                <button key={ed.slug} type="button" className="group inline-flex items-center gap-1.5">
                  <EditoriaPixelIcon slug={ed.slug} size={16} className="text-[var(--accent-editorial)]" />
                  <Kicker>{ed.kicker}</Kicker>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border border-[var(--rule)] p-5">
            <p className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              Réguas & Trama Bayer 4×4
            </p>
            <Rule variant="double" />
            <Rule variant="strong" />
            <Rule variant="hairline" />
            <div className="relative h-14 border border-[var(--rule)] bg-[var(--paper-sunk)]">
              <div className="dither-overlay absolute inset-0" />
            </div>
          </div>

          <div className="space-y-3 border border-[var(--rule)] p-5" aria-busy="true">
            <p className="font-mono text-[11px] uppercase text-[var(--ink-3)]">
              Skeleton em dither (steps)
            </p>
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      </section>

      {/* 4. Laboratório de Efeitos (ADENDO-01 Critério 5.1) */}
      <section className="space-y-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
          ▸ 04. Laboratório isolado de efeitos e orçamento (Critério 5.1)
        </h2>

        <div className="overflow-x-auto border border-[var(--rule)]">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b-2 border-[var(--ink)] bg-[var(--paper-sunk)]">
                <th className="p-3">Momento</th>
                <th className="p-3">Efeito</th>
                <th className="p-3">Peso adicionado</th>
                <th className="p-3">Impacto LCP / INP</th>
                <th className="p-3">Decisão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {EFFECT_BENCHMARKS.map((ef) => (
                <tr key={ef.id}>
                  <td className="p-3 font-bold text-[var(--accent-editorial)]">{ef.id}</td>
                  <td className="p-3 font-sans text-[var(--ink)]">{ef.name}</td>
                  <td className="p-3">{ef.weight}</td>
                  <td className="p-3 font-sans text-[var(--ink-2)]">{ef.impact}</td>
                  <td className="p-3 font-semibold text-[var(--moss)]">{ef.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Demo A: SplitText */}
          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-raised)] p-5">
            <div className="flex items-center justify-between">
              <Kicker>DEMO A · NAMEPLATE</Kicker>
              <button
                type="button"
                onClick={replaySplitText}
                className="border border-[var(--ink)] px-3 py-1 font-mono text-xs uppercase hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
              >
                Reproduzir
              </button>
            </div>
            <div
              key={splitKey}
              ref={nameplateRef}
              className="overflow-hidden font-display text-3xl font-bold uppercase tracking-[0.08em]"
            >
              {BRAND.uppercaseName}
            </div>
          </div>

          {/* Demo B: Capa Dither Resolve */}
          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-raised)] p-5">
            <div className="flex items-center justify-between">
              <Kicker>DEMO B · CAPA DITHER</Kicker>
              <button
                type="button"
                onClick={() => setCoverKey((k) => k + 1)}
                className="border border-[var(--ink)] px-3 py-1 font-mono text-xs uppercase hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
              >
                Resolver
              </button>
            </div>
            <div className="relative h-20 overflow-hidden border border-[var(--rule)] bg-[var(--ink)]">
              <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--paper)]">
                Imagem LCP visível desde o 1º frame
              </div>
              <div
                key={coverKey}
                className="dither-overlay cover-dither-resolve absolute inset-0"
              />
            </div>
          </div>

          {/* Demo C + E: Lenis Velocity + Barra 20 segmentos */}
          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-raised)] p-5">
            <div className="flex items-center justify-between">
              <Kicker>DEMO C / E · LENIS + 20 BLOCOS</Kicker>
              <span className="font-mono text-xs text-[var(--ink-3)]">
                lenis.velocity: {velocity}
              </span>
            </div>
            <div className="grid grid-cols-20 gap-0.5" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}>
              {Array.from({ length: 20 }, (_, i) => (
                <span
                  key={i}
                  className={`block h-2.5 border border-[var(--rule)] ${
                    i < readingSegs ? 'bg-[var(--accent-editorial)]' : 'bg-[var(--paper)]'
                  }`}
                />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={20}
              value={readingSegs}
              onChange={(e) => setReadingSegs(Number(e.target.value))}
              aria-label="Simular progresso de leitura em 20 blocos"
              className="w-full accent-[var(--accent-editorial)]"
            />
          </div>

          {/* Demo D: Placar 20 blocos steps */}
          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-sunk)] p-5">
            <div className="flex items-center justify-between">
              <Kicker>DEMO D · PLACAR 20 BLOCOS</Kicker>
              <button
                type="button"
                onClick={replayScoreSteps}
                className="border border-[var(--ink)] px-3 py-1 font-mono text-xs uppercase hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
              >
                Contar em passos
              </button>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-pixel text-4xl font-bold text-[var(--ink)]">
                {scoreDemo.toFixed(1).replace('.', ',')}
              </span>
              <span className="font-mono text-xs text-[var(--ink-3)]">/ 10</span>
            </div>
            <div
              role="meter"
              aria-label={`Nota ${scoreDemo.toFixed(1).replace('.', ',')} de 10`}
              aria-valuenow={scoreDemo}
              aria-valuemin={0}
              aria-valuemax={10}
              className="grid gap-1"
              style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
            >
              {Array.from({ length: 20 }, (_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`block h-3 border border-[var(--ink)] ${
                    i < blocksDemo ? 'bg-[var(--accent-editorial)]' : 'bg-[var(--paper)]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Demo F: Type Garden + Efeitos de Texto (React Bits & Magic UI) */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-raised)] p-5">
            <div className="flex items-center justify-between">
              <Kicker interactive>DEMO F · TYPE GARDEN</Kicker>
              <a
                href="/jardim"
                className="border border-[var(--ink)] px-3 py-1 font-mono text-xs uppercase hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
              >
                Abrir Lab →
              </a>
            </div>
            <TypeGardenCanvas
              text={BRAND.uppercaseName}
              interactive
              density={0.7}
              seed={19}
              fontHeightRatio={0.48}
              className="h-28 w-full border border-[var(--rule-hairline)] bg-[var(--paper)]"
            />
            <p className="font-mono text-[11px] text-[var(--ink-3)]">
              Clique e digite no quadro acima · hastes em --moss · rosas em --accent-editorial
            </p>
          </div>

          <div className="space-y-3 border border-[var(--rule)] bg-[var(--paper-raised)] p-5">
            <Kicker interactive>DEMO G · MICRO-TIPOGRAFIA</Kicker>
            <p className="font-serif text-base leading-relaxed text-[var(--ink-2)]">
              Passe o cursor sobre qualquer kicker <Kicker interactive>GAMES</Kicker> para acionar a
              decodificação monoespaçada (React Bits) e observe o marca-texto editorial{' '}
              <TextHighlighter className="text-[var(--ink)]">
                contexto, fontes primárias e zero clickbait
              </TextHighlighter>{' '}
              varrer ao entrar na tela (Magic UI).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
