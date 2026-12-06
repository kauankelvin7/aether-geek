'use client';

import React, { useEffect, useState } from 'react';
import { resolveSafeEmbed } from '@/lib/sanitize';
import { IconPlay } from '@/design-system/icons';
import { Button } from '@/design-system/ui/Button';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { EMBEDS_CONSENT_STORAGE_KEY } from '../layout/PreferencesModal';

/**
 * EmbedFacade (Seção 11.3 / LGPD):
 * aceita apenas provedores da allowlist (youtube-nocookie / vimeo dnt=1)
 * e só carrega o iframe após clique explícito do leitor ou consentimento salvo.
 */
export function EmbedFacade({
  url,
  title,
  credit,
}: {
  url: string;
  title: string;
  credit?: string;
}) {
  const { t } = useI18n();
  const safe = resolveSafeEmbed(url);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        setLoaded(window.localStorage.getItem(EMBEDS_CONSENT_STORAGE_KEY) === 'true');
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener('aether-embeds-change', sync);
    return () => window.removeEventListener('aether-embeds-change', sync);
  }, []);

  if (!safe) return null;

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-alt)]">
      {loaded ? (
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={safe.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        </div>
      ) : (
        <div className="dither-lqip flex aspect-video flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
            {safe.provider.toUpperCase()} · {t.media.embedLoadTitle}
          </span>
          <p className="max-w-md font-display text-xl font-bold text-[var(--ink)]">{title}</p>
          <p className="max-w-md font-sans text-xs leading-relaxed text-[var(--ink-2)]">
            {t.media.embedPrivacyNote}
          </p>
          <Button variant="primary" onClick={() => setLoaded(true)}>
            <IconPlay size={16} />
            {t.media.embedLoadButton}
          </Button>
        </div>
      )}
      {credit ? (
        <figcaption className="border-t border-[var(--rule)] px-4 py-2 font-sans text-xs text-[var(--ink-2)]">
          {title} — <span className="font-semibold text-[var(--ink)]">{credit}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
