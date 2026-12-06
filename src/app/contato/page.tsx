import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';

export const metadata: Metadata = {
  title: 'Contato',
  description: 'Fale com a redação do Aether Geek: redacao@aethergeek.com.br.',
};

export default function ContatoPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>REDAÇÃO</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Contato
      </h1>
      <Rule variant="thin" className="mt-5" />
      <div className="article-body mt-7">
        <p>
          Pauta, correção factual, pedido de privacidade (LGPD) ou conversa sobre games, cinema,
          séries e tecnologia: a redação responde pelo e-mail oficial.
        </p>
        <p className="font-mono text-base">
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a>
        </p>
        <h2>Antes de escrever</h2>
        <p>
          Correções de matéria são analisadas mais rápido quando você envia o link da página e a
          fonte de referência. Todas as correções aceitas são publicadas no nosso{' '}
          <Link href="/correcoes">Registro de Correções</Link>.
        </p>
        <p>
          Sugestões de pauta funcionam melhor com link para o comunicado ou documentação oficial —
          é daí que a nossa curadoria parte. Não aceitamos publieditorial disfarçado nem nota de
          review combinada.
        </p>
      </div>
    </article>
  );
}
