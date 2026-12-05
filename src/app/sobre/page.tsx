import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sobre e Política Editorial',
  description: 'Como o Aether Geek trabalha: curadoria humana com apoio de IA, fontes primárias e zero clickbait.',
};

export default function SobrePage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <h1 className="text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-primary">Sobre o Aether Geek</h1>
      <div className="article-body mt-6">
        <p>
          O Aether Geek é um blog de cultura pop em alta definição: games, cinema, séries,
          tecnologia e reviews. Nasceu para fazer o contrário do que a internet virou — em vez de
          correr atrás do clique, a gente corre atrás do contexto.
        </p>
        <h2>Política editorial</h2>
        <p>
          Nossa curadoria é humana, feita a partir do Briefing Geek semanal, e conta com apoio de
          IA (o Atlas, da Muse) para pesquisar, organizar e rascunhar. Nenhuma matéria é publicada
          sem revisão humana e sem aprovação editorial explícita.
        </p>
        <p>
          Trabalhamos só com fontes primárias sempre que possível: páginas oficiais de estúdios,
          fabricantes, distribuidoras e plataformas. Cada matéria lista suas fontes ao final do
          texto, para você conferir por conta própria.
        </p>
        <h2>Reviews</h2>
        <p>
          Nota não se compra e não se negocia. Reviews trazem nota numérica, prós, contras e
          veredito curto, com os critérios na mesa. Se algo mudar depois da publicação — um patch,
          uma correção de preço, um fato novo — a matéria é atualizada e a data de atualização fica
          visível.
        </p>
        <h2>Correções</h2>
        <p>
          Errou, corrige. Se você encontrar um erro, escreva para{' '}
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a> que a gente
          verifica e corrige com registro da alteração.
        </p>
      </div>
    </article>
  );
}
