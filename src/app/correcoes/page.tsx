import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, getAllCorrections } from '@/lib/content';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { IconCorrection } from '@/design-system/icons';

export const metadata: Metadata = {
  title: 'Correções',
  description:
    'Registro público de correções editoriais do Aether Geek: transparência quando um erro factual é identificado.',
};

export default function CorrecoesPage() {
  const corrections = getAllCorrections();

  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>
        <IconCorrection size={16} />
        PRESTAÇÃO DE CONTAS
      </Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Registro de Correções
      </h1>
      <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        Quando erramos um dado, nome, data ou especificação técnica, corrigimos o texto e
        registramos publicamente a alteração com data e explicação — sem apagar o histórico.
      </p>
      <Rule variant="thin" className="mt-5" />

      {corrections.length > 0 ? (
        <ul className="mt-8 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {corrections.map((item) => (
            <li key={`${item.slug}-${item.date}`} className="py-5">
              <p className="font-mono text-xs text-[var(--ink-3)]">{formatDate(item.date)}</p>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                <Link href={`/materia/${item.slug}`} className="headline-link">
                  {item.title}
                </Link>
              </h2>
              <p className="mt-2 font-serif text-base leading-relaxed text-[var(--ink-2)]">
                {item.note}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 border-y border-[var(--rule)] py-8">
          <p className="font-serif text-base leading-relaxed text-[var(--ink-2)]">
            Nenhuma correção factual registrada nas matérias publicadas desta edição até o momento.
          </p>
          <p className="mt-3 font-sans text-sm text-[var(--ink-3)]">
            Encontrou algum erro? Envie o link e a fonte de referência para{' '}
            <a
              href="mailto:redacao@aethergeek.com.br"
              className="underline decoration-[var(--ember)] underline-offset-4 hover:text-[var(--ember)]"
            >
              redacao@aethergeek.com.br
            </a>
            .
          </p>
        </div>
      )}
    </article>
  );
}
