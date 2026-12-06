'use client';

import Link from 'next/link';
import React, { useState } from 'react';

type FormState = 'idle' | 'loading' | 'success' | 'error';

const EDITORIAS = [
  { value: 'games', label: 'Games' },
  { value: 'cinema', label: 'Cinema' },
  { value: 'series', label: 'Séries' },
  { value: 'tecnologia', label: 'Tecnologia' },
  { value: 'reviews', label: 'Reviews' },
] as const;

const inputClass =
  'min-h-[46px] w-full border border-[var(--ink)] bg-[var(--paper)] px-3.5 font-sans text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none';
const labelClass = 'font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]';

/**
 * Formulário de contribuição — mesmo padrão anti-spam da newsletter:
 * honeypot anti-bot, validação no cliente + Zod no servidor, rate limit (5 req/min).
 */
export default function ContribuaForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [editoria, setEditoria] = useState<string>('games');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [originality, setOriginality] = useState(false);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(''); // honeypot
  const [state, setState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setState('error');
      setErrorMsg('Informe seu nome.');
      return;
    }
    if (!email.trim().includes('@')) {
      setState('error');
      setErrorMsg('Digite um endereço de e-mail válido.');
      return;
    }
    if (title.trim().length < 5) {
      setState('error');
      setErrorMsg('Informe o título da pauta.');
      return;
    }
    if (summary.trim().length < 20) {
      setState('error');
      setErrorMsg('Conte a pauta em 2–3 frases.');
      return;
    }
    if (content.trim().length < 10) {
      setState('error');
      setErrorMsg('Envie o texto da pauta ou um link de referência.');
      return;
    }
    if (!originality) {
      setState('error');
      setErrorMsg('Confirme que o texto é seu e inédito.');
      return;
    }
    if (!consent) {
      setState('error');
      setErrorMsg('É preciso aceitar a Política de Privacidade para enviar.');
      return;
    }

    setState('loading');
    try {
      const res = await fetch('/api/contribua', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          title: title.trim(),
          editoria,
          summary: summary.trim(),
          content: content.trim(),
          originality,
          consent,
          company,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState('error');
        setErrorMsg(data.error ?? 'Não foi possível enviar sua pauta agora.');
        return;
      }
      setState('success');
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
        className="space-y-3 border border-[var(--ink)] bg-[var(--paper)] p-5 text-[var(--ink)]"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
          [ PAUTA RECEBIDA ]
        </p>
        <p className="font-serif text-sm leading-relaxed">
          Recebemos sua pauta — obrigado por escrever para o Éter Geek. A redação revisa cada
          envio e responde por e-mail em até 7 dias, publicando apenas o que passar pela curadoria.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {/* Honeypot anti-bot invisível */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contribua-company">Empresa</label>
        <input
          id="contribua-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="contribua-name" className={labelClass}>
            Nome completo *
          </label>
          <input
            id="contribua-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            disabled={state === 'loading'}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="contribua-email" className={labelClass}>
            E-mail *
          </label>
          <input
            id="contribua-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com.br"
            disabled={state === 'loading'}
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="contribua-title" className={labelClass}>
          Título da pauta *
        </label>
        <input
          id="contribua-title"
          name="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex.: Por que o modo foto virou o novo endgame dos jogos"
          disabled={state === 'loading'}
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="contribua-editoria" className={labelClass}>
          Editoria *
        </label>
        <select
          id="contribua-editoria"
          name="editoria"
          required
          value={editoria}
          onChange={(e) => setEditoria(e.target.value)}
          disabled={state === 'loading'}
          className={inputClass}
        >
          {EDITORIAS.map((ed) => (
            <option key={ed.value} value={ed.value}>
              {ed.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="contribua-summary" className={labelClass}>
          Resumo em 2–3 frases *
        </label>
        <textarea
          id="contribua-summary"
          name="summary"
          required
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Do que trata a pauta e por que ela importa agora?"
          disabled={state === 'loading'}
          className={`${inputClass} resize-y py-3 leading-relaxed`}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="contribua-content" className={labelClass}>
          Texto completo ou link de referência *
        </label>
        <textarea
          id="contribua-content"
          name="content"
          required
          rows={8}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Cole o texto da pauta ou o link do comunicado, trailer oficial ou documentação que sustenta a ideia."
          disabled={state === 'loading'}
          className={`${inputClass} resize-y py-3 leading-relaxed`}
        />
        <p className="font-sans text-xs leading-relaxed text-[var(--ink-3)]">
          Um dos dois basta: texto próprio ou link para a fonte primária.
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
        <input
          type="checkbox"
          checked={originality}
          onChange={(e) => setOriginality(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent-editorial)]"
        />
        <span>
          Confirmo que o texto enviado é meu e inédito, e que não reproduz material de terceiros
          sem autorização. *
        </span>
      </label>

      <label className="flex cursor-pointer items-start gap-2.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent-editorial)]"
        />
        <span>
          Concordo com o uso dos meus dados para análise desta pauta e li a{' '}
          <Link
            href="/privacidade"
            className="underline decoration-[var(--accent-editorial)] underline-offset-4"
          >
            Política de Privacidade
          </Link>{' '}
          (LGPD). *
        </span>
      </label>

      {state === 'error' && errorMsg ? (
        <p
          role="alert"
          className="border-l-2 border-[var(--accent-editorial)] pl-3 font-mono text-xs text-[var(--accent-editorial)]"
        >
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={state === 'loading'}
        className="min-h-[46px] border border-[var(--ink)] bg-[var(--ink)] px-6 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)] transition-colors hover:border-[var(--accent-editorial)] hover:bg-[var(--accent-editorial)] hover:text-[var(--on-ember)] disabled:opacity-60"
      >
        {state === 'loading' ? 'Enviando...' : 'Enviar pauta'}
      </button>
    </form>
  );
}
