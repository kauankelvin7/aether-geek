import type { Metadata } from 'next';
import Link from 'next/link';
import { AUTHORS } from '@/lib/content';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EditorBanner } from '@/components/editorial/EditorBanner';

export const metadata: Metadata = {
  title: 'Equipe e Autoria',
  description:
    'Quem faz o Éter Geek: responsabilidade editorial humana, papel do assistente Atlas (Muse), canais de contato e critérios de autoria.',
};

export default function EquipePage() {
  const aiAssistants = AUTHORS.filter((author) => author.type !== 'human');

  return (
    <article className="mx-auto mt-10 max-w-5xl">
      <header className="max-w-reading">
        <Kicker>TRANSPARÊNCIA EDITORIAL</Kicker>
        <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
          Equipe e Autoria
        </h1>
        <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
          A promessa de fontes primárias só se sustenta quando o leitor sabe exatamente quem escreve,
          quem revisa e qual ferramenta entra no processo.
        </p>
      </header>

      <Rule variant="double" className="my-6" />

      {/* Banner editorial comprido do editor-chefe com redes e contato */}
      <EditorBanner />

      {/* Assistente editorial de pesquisa */}
      {aiAssistants.length > 0 ? (
        <div className="mt-8 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {aiAssistants.map((author) => (
            <section key={author.id} className="py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[var(--ink)]">{author.name}</h2>
                <span className="font-pixel text-[0.7rem] uppercase tracking-[0.06em] text-[var(--ember)]">
                  ASSISTENTE EDITORIAL
                </span>
              </div>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink-3)]">
                {author.role}
              </p>
              <p className="mt-3 max-w-reading font-serif text-[1.0625rem] leading-relaxed text-[var(--ink-2)]">
                {author.bio}
              </p>
            </section>
          ))}
        </div>
      ) : null}

      <div className="article-body mt-8 max-w-reading">
        <h2>Como uma matéria nasce e vai ao ar</h2>
        <ol>
          <li>
            <strong>Pauta semanal:</strong> selecionada manualmente no Briefing de Sábado com base
            em lançamentos, anúncios oficiais e documentação verificável.
          </li>
          <li>
            <strong>Pesquisa e estruturação:</strong> a edição organiza fontes primárias e
            valida links, legendas e créditos de imagem, com apoio do assistente Atlas.
          </li>
          <li>
            <strong>Revisão e aprovação humana:</strong> toda matéria, nota de review e correção
            passa por leitura e aprovação explícita do editor-chefe antes da publicação.
          </li>
        </ol>
        <p>
          Leia mais na nossa <Link href="/sobre">Política Editorial</Link> ou fale com a redação em{' '}
          <Link href="/contato">Contato</Link>.
        </p>
      </div>
    </article>
  );
}
