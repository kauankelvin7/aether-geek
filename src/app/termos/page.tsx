import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description: 'Termos de uso do Aether Geek: conteúdo, propriedade intelectual e responsabilidades.',
};

/** Adaptado das páginas legais do Leve (Terms.tsx), ajustado para o Aether Geek. */
export default function TermosPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <h1 className="text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-primary">Termos de Uso</h1>
      <div className="article-body mt-6">
        <p>
          Ao acessar o Aether Geek, você concorda com estes termos. Eles são curtos de propósito:
          regra boa é regra que dá para ler.
        </p>
        <h2>Conteúdo</h2>
        <p>
          Os textos do Aether Geek são de nossa autoria e podem ser citados com link para a matéria
          original. Imagens de capa pertencem aos respectivos detentores (estúdios, fabricantes e
          distribuidoras, sempre creditados) e são usadas em contexto editorial e jornalístico.
        </p>
        <h2>Opiniões e reviews</h2>
        <p>
          Reviews expressam a avaliação editorial do Aether Geek no momento da publicação. Preços,
          datas e disponibilidade citados nas matérias podem mudar — confira sempre a fonte oficial
          linkada no texto antes de decidir uma compra.
        </p>
        <h2>Newsletter</h2>
        <p>
          A assinatura é gratuita e pode ser cancelada a qualquer momento, sem burocracia. O envio
          segue a nossa <a href="/privacidade">Política de Privacidade</a>.
        </p>
        <h2>Responsabilidade</h2>
        <p>
          Fazemos o possível para manter as informações corretas e atualizadas, a partir de fontes
          primárias. Ainda assim, não nos responsabilizamos por decisões tomadas com base em
          informações que tenham mudado após a publicação.
        </p>
      </div>
    </article>
  );
}
