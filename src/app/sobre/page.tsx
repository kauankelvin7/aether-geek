import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { SplitHeadline } from '@/components/text/SplitHeadline';
import { TextHighlighter } from '@/components/text/TextHighlighter';

export const metadata: Metadata = {
  title: 'Sobre e Política Editorial',
  description:
    'Como o Éter Geek trabalha: curadoria humana, fontes primárias, política de datas e zero clickbait.',
};

export default function SobrePage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>O JORNAL</Kicker>
      <SplitHeadline
        as="h1"
        className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]"
      >
        Sobre o Éter Geek
      </SplitHeadline>
      <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        Jornalismo digital de games, cinema, séries e tecnologia com{' '}
        <TextHighlighter className="text-[var(--ink)]">
          contexto, fontes primárias e zero clickbait
        </TextHighlighter>
        .
      </p>
      <Rule variant="thin" className="mt-5" />

      <div className="article-body mt-7">
        <p>
          O Éter Geek nasceu para fazer o contrário do que a imprensa apressada de entretenimento
          virou: em vez de perseguir o clique fácil, corremos atrás do contexto, da documentação
          original e do texto que respeita o tempo de quem lê.
        </p>

        <h2>Política editorial e transparência</h2>
        <p>
          Nenhuma matéria vai ao ar sem revisão humana e aprovação explícita da edição. Nossa
          curadoria é humana, definida a partir do Briefing Geek de sábado, e trabalha com fontes
          primárias sempre que existem. Conheça os detalhes na página{' '}
          <Link href="/equipe">Equipe e autoria</Link>.
        </p>
        <p className="text-sm">
          Nota: a edição conta com apoio do Atlas (Muse), assistente editorial para coleta de
          comunicados oficiais, checagem estrutural e rascunho.
        </p>
        <p>
          Trabalhamos com fontes primárias sempre que existem: páginas oficiais de estúdios,
          fabricantes, notas técnicas, trailers oficiais e a obra analisada em si. Cada matéria
          exibe uma caixa dedicada de fontes ao final do texto, diferenciando fontes primárias e
          complementares.
        </p>

        <h2>Política de datas (Publicado, Atualizado e Revisitado)</h2>
        <p>
          Transparência temporal é parte da confiança editorial. Diferenciamos explicitamente três
          estados: <strong>Publicado</strong> (data da primeira edição), <strong>Atualizado</strong>{' '}
          (quando um fato novo, patch ou correção altera o texto) e <strong>Revisitado</strong>{' '}
          (quando uma obra de ano anterior volta à pauta por relevância atual). Nenhuma análise de
          anos anteriores retorna à capa disfarçada de lançamento inédito.
        </p>

        <h2>Reviews sem nota comprada</h2>
        <p>
          Nota não se negocia. Reviews apresentam nota numérica de 0 a 10 com uma casa decimal,
          medidor visual acessível, prós, contras e veredito objetivo. Se uma atualização posterior
          mudar substancialmente a experiência, registramos a data e o motivo da revisão.
        </p>

        <h2>Correções e transparência</h2>
        <p>
          Errou, corrige — sem apagar a história. Todas as correções factuais ficam registradas no
          corpo da matéria afetada e no índice público de <Link href="/correcoes">Correções</Link>.
          Para reportar um erro, escreva para{' '}
          <a href="mailto:redacao@etergeek.com.br">redacao@etergeek.com.br</a>.
        </p>
      </div>
    </article>
  );
}
