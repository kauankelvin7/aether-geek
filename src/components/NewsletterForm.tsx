'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { Button } from '@/design-system/ui/Button';
import { Input } from '@/design-system/ui/Input';
import { NewsletterCoinSprite } from '@/design-system/sprites/PixelSprites';
import { useI18n } from '@/lib/i18n/I18nProvider';

type State = 'idle' | 'sending' | 'done' | 'error';

/**
 * Newsletter editorial (Seção 6.2 / 7.1 item 9):
 * double opt-in, honeypot anti-bot, consentimento LGPD explícito e
 * sprite de moeda pixelada de 8 quadros em CSS steps(8) na confirmação.
 */
export default function NewsletterForm() {
  const { t } = useI18n();
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState('sending');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          company: form.get('company'),
          consent: form.get('consent') === 'on',
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? t.newsletter.errorFallback);
      setState('done');
      setMessage(data.message ?? t.newsletter.confirmedFallback);
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : t.newsletter.errorFallback);
    }
  }

  if (state === 'done') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-4 border border-[var(--ink)] bg-[var(--paper-alt)] px-4 py-4"
      >
        <NewsletterCoinSprite size={32} />
        <div>
          <p className="font-sans text-sm font-bold text-[var(--ink)]">{message}</p>
          <p className="mt-0.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
            {t.newsletter.confirmedSuffix}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate={false}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          {t.newsletter.emailLabel}
        </label>
        <Input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder={t.newsletter.emailPlaceholder}
          className="flex-1"
        />
        {/* Honeypot anti-bot: invisível para humanos */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <Button type="submit" variant="primary" disabled={state === 'sending'}>
          {state === 'sending' ? t.newsletter.sending : t.newsletter.submit}
        </Button>
      </div>
      <label className="flex items-start gap-2.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 accent-[var(--ember)]"
        />
        <span>
          {t.newsletter.consentPrefix}{' '}
          <Link href="/privacidade" className="underline decoration-[var(--ember)] underline-offset-2">
            {t.newsletter.privacyLink}
          </Link>
          .
        </span>
      </label>
      <p className="font-mono text-[0.72rem] text-[var(--ink-3)]">{t.newsletter.doubleOptInNote}</p>
      <div aria-live="polite">
        {state === 'error' ? (
          <p role="alert" className="font-sans text-sm font-medium text-[var(--ember)]">
            {message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
