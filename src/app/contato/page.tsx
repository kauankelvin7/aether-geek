import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EditorBanner } from '@/components/editorial/EditorBanner';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Contato',
  description: `Fale com a redação do ${BRAND.name}: ${BRAND.email}, Instagram, LinkedIn e GitHub.`,
};

export default function ContatoPage() {
  return (
    <article className="mx-auto mt-10 max-w-5xl">
      <header className="max-w-reading">
        <Kicker>REDAÇÃO</Kicker>
        <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
          Contato
        </h1>
        <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
          Pauta, correção factual, pedido de privacidade (LGPD) ou conversa sobre games, cinema,
          séries e tecnologia: fale diretamente com a redação ou acompanhe nossas redes.
        </p>
      </header>

      <Rule variant="double" className="my-6" />

      <EditorBanner compact />

      <div className="article-body mt-8 max-w-reading">
        <h2>Antes de escrever</h2>
        <p>
          Correções de matéria são analisadas mais rápido quando você envia o link da página e a
          fonte de referência. Todas as correções aceitas são publicadas no nosso{' '}
          <Link href="/correcoes">Registro de Correções</Link>.
        </p>
        <p>
          Sugestões de pauta funcionam melhor com link para o comunicado ou documentação oficial —
          é daí que a nossa curadoria parte. Não aceitamos publieditorial disfarçado nem nota de
          review combinada. Tem uma pauta pronta? Envie pelo formulário em{' '}
          <Link href="/contribua">Contribua</Link> — a redação revisa e responde.
        </p>
      </div>
    </article>
  );
}
