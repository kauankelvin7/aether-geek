'use client';

import Link from 'next/link';
import React from 'react';
import { IconArrowRight, IconCorrection, IconNewsletter, IconSource } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

/**
 * Módulos de serviço no meio da capa (inspirados na referência NYT — Seção 2 / 14.8):
 * mantêm a densidade editorial equilibrada mesmo em semanas com menos matérias.
 */
export function ServiceModules() {
  const { t } = useI18n();

  const modules = [
    {
      icon: IconNewsletter,
      kicker: t.home.serviceWeeklyKicker,
      title: t.home.briefingTitle,
      description: t.home.briefingDesc,
      href: '/#newsletter',
      cta: t.utility.newsletter,
    },
    {
      icon: IconSource,
      kicker: t.home.serviceMethodologyKicker,
      title: t.home.transparencyTitle,
      description: t.home.transparencyDesc,
      href: '/sobre',
      cta: t.article.howWeWork,
    },
    {
      icon: IconCorrection,
      kicker: t.home.serviceTransparencyKicker,
      title: t.home.calendarTitle,
      description: t.home.calendarDesc,
      href: '/correcoes',
      cta: t.nav.corrections,
    },
  ];

  return (
    <section
      aria-labelledby="servico-editorial-titulo"
      className="border-y border-[var(--rule)] bg-[var(--paper-alt)] py-6"
    >
      <h2 id="servico-editorial-titulo" className="sr-only">
        {t.home.serviceHeading}
      </h2>
      <div className="grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--rule)]">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.href} className="flex flex-col px-4 sm:px-6">
              <p className="flex items-center gap-2 font-pixel text-[0.72rem] uppercase tracking-[0.06em] text-[var(--ember)]">
                <Icon size={16} />
                {m.kicker}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[var(--ink)]">
                {m.title}
              </h3>
              <p className="mt-1.5 flex-1 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
                {m.description}
              </p>
              <Link
                href={m.href}
                className="mt-3 inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.05em] text-[var(--ink)] hover:text-[var(--ember)]"
              >
                {m.cta}
                <IconArrowRight size={16} />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
