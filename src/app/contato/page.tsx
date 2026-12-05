import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contato',
  description: 'Fale com a redação do Aether Geek: redacao@aethergeek.com.br.',
};

export default function ContatoPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <h1 className="text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-primary">Contato</h1>
      <div className="article-body mt-6">
        <p>
          Pauta, correção, parceria ou só um papo sobre games e cinema: a redação responde pelo
          e-mail oficial.
        </p>
        <p>
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a>
        </p>
        <h2>Antes de escrever</h2>
        <p>
          Correções de matéria vão mais rápido se você mandar o link da matéria e o trecho em
          questão. Sugestões de pauta funcionam melhor com a fonte oficial do assunto — é daí que a
          nossa curadoria parte.
        </p>
        <p>
          Não aceitamos publieditorial disfarçado de matéria nem nota de review combinada. Parcerias
          comerciais, quando existirem, serão sempre identificadas como tal.
        </p>
      </div>
    </article>
  );
}
