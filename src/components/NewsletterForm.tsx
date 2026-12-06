'use client';

import Link from 'next/link';
import React, { useState } from 'react';

type FormState = 'idle' | 'loading' | 'success' | 'error';

/**
 * C12 — Newsletter editorial (Protótipo v2):
 * - Input com borda reta (2px), checkbox LGPD (/privacidade), honeypot anti-bot
 * - Estados idle / loading / success / error inline (nunca só toast)
 * - Sucesso: barra de 20 blocos completa + "Confira seu e-mail"
 * - Sem WebGL, sem canvas de faíscas (D2)
 */
export default function NewsletterForm({ inverted = false }: { inverted?: boolean }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(''); // honeypot
  const [state, setState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setState('error');
      setErrorMsg('Digite um endereço de e-mail válido.');
      return;
    }
    if (!consent) {
      setState('error');
      setErrorMsg('É preciso aceitar a Política de Privacidade para assinar.');
      return;
    }

    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, consent, company }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState('error');
        setErrorMsg(data.error ?? 'Não foi possível registrar seu e-mail agora.');
        return;
      }
      setState('success');
      setEmail('');
    } catch {
      setState('error');
      setErrorMsg('Erro de conexão. Tente novamente em instantes.');
    }
  }

  if (state === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`space-y-3 border p-5 ${
          inverted
            ? 'border-[var(--on-ink)]/30 bg-[var(--on-ink)]/5 text-[var(--on-ink)]'
            : 'border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]'
        }`}
      >
        <div
          aria-hidden="true"
          className="grid gap-1"
          style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
        >
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className="block h-2.5 bg-[var(--phosphor)]"
            />
          ))}
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
          [ INSCRIÇÃO REGISTRADA ] Confira seu e-mail
        </p>
        <p className="font-serif text-sm opacity-90">
          Enviaremos o resumo semanal assim que a confirmação (double opt-in) for concluída. Sem
          spam, cancelamento em um clique.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3" data-track-type="newsletter_submit">
      {/* Honeypot anti-bot invisível */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="newsletter-company">Empresa</label>
        <input
          id="newsletter-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Seu endereço de e-mail
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@exemplo.com.br"
          disabled={state === 'loading'}
          className={`min-h-[46px] flex-1 border px-3.5 font-sans text-sm focus:outline-none ${
            inverted
              ? 'border-[var(--on-ink)]/35 bg-[var(--paper)] text-[var(--ink)] placeholder:text-[var(--ink-3)]'
              : 'border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] placeholder:text-[var(--ink-3)]'
          }`}
        />

        <button
          type="submit"
          disabled={state === 'loading'}
          className={`min-h-[46px] shrink-0 border px-6 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-60 ${
            inverted
              ? 'border-[var(--newsletter-accent)] bg-[var(--newsletter-accent)] text-[#101014] hover:bg-[var(--paper)] hover:border-[var(--paper)] hover:text-[#101014]'
              : 'border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)] hover:bg-[var(--accent-editorial)] hover:border-[var(--accent-editorial)] hover:text-[var(--on-ember)]'
          }`}
        >
          {state === 'loading' ? 'Enviando...' : 'Assinar'}
        </button>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 font-sans text-xs leading-relaxed">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent-editorial)]"
        />
        <span className={inverted ? 'opacity-90' : 'text-[var(--ink-2)]'}>
          Concordo em receber o resumo semanal e li a{' '}
          <Link
            href="/privacidade"
            className="underline decoration-[var(--accent-editorial)] underline-offset-4"
          >
            Política de Privacidade
          </Link>{' '}
          (LGPD).
        </span>
      </label>

      {state === 'error' && errorMsg ? (
        <p
          role="alert"
          className={`border-l-2 border-[var(--accent-editorial)] pl-3 font-mono text-xs ${
            inverted ? 'text-[var(--on-ink)]' : 'text-[var(--accent-editorial)]'
          }`}
        >
          {errorMsg}
        </p>
      ) : null}
    </form>
  );
}
