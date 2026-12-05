'use client';

import { useState } from 'react';

type State = 'idle' | 'sending' | 'done' | 'error';

/** Newsletter: POST para /api/newsletter com honeypot. Sem mailto, sem provedor externo. */
export default function NewsletterForm() {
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
      if (!res.ok) throw new Error(data.error ?? 'Não foi possível concluir agora.');
      setState('done');
      setMessage(data.message ?? 'Inscrição confirmada.');
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : 'Não foi possível concluir agora.');
    }
  }

  if (state === 'done') {
    return (
      <p role="status" aria-live="polite" className="border border-mint bg-panelAlt px-4 py-3 text-sm text-primary">
        {message} Toda semana, um resumo direto ao ponto — sem spam.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate={false}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Seu e-mail
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="seu@email.com"
          className="min-h-[44px] w-full flex-1 border border-line bg-void px-4 py-2.5 font-mono text-sm text-primary placeholder:text-secondary focus:outline-none"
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
        <button
          type="submit"
          disabled={state === 'sending'}
          className="btn-pixel pri min-h-[44px] disabled:opacity-60"
        >
          {state === 'sending' ? 'Enviando...' : 'Assinar grátis'}
        </button>
      </div>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-secondary">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        Aceito receber a newsletter do Aether Geek e sei que posso cancelar quando quiser, conforme a{' '}
        <a href="/privacidade" className="underline underline-offset-2">Política de Privacidade</a>.
      </label>
      <div aria-live="polite">
        {state === 'error' && (
          <p role="alert" className="text-sm text-ember">
            {message} Confira o e-mail digitado e tente de novo.
          </p>
        )}
      </div>
    </form>
  );
}
