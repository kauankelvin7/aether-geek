import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description:
    'Termos de uso, direitos autorais (Lei nº 9.610/1998), transparência comercial (CDC / CONAR) e conformidade legal do Aether Geek.',
};

export default function TermosPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>LEGAL · MARCO CIVIL &amp; CDC</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Termos de Uso
      </h1>
      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]">
        Vigência: 5 de dezembro de 2026 · Jurisdição: República Federativa do Brasil
      </p>
      <Rule variant="thin" className="mt-5" />

      <div className="article-body mt-7">
        <p>
          Ao acessar o Aether Geek, você concorda com estes termos. Eles seguem a legislação
          brasileira vigente — em especial o Marco Civil da Internet (Lei nº 12.965/2014), a Lei de
          Direitos Autorais (Lei nº 9.610/1998), o Código de Defesa do Consumidor (Lei nº 8.078/1990)
          e a LGPD (Lei nº 13.709/2018).
        </p>

        <h2>1. Conteúdo e direitos autorais (Lei nº 9.610/1998)</h2>
        <p>
          Os textos publicados no Aether Geek são de nossa autoria editorial e podem ser citados para
          fins informativos ou críticos com crédito explícito e link para a matéria original.
          Imagens, capturas de tela e materiais de divulgação pertencem aos respectivos estúdios,
          fabricantes e distribuidoras — sempre creditados na legenda e usados sob o amparo do
          Art. 46 da Lei nº 9.610/1998 para fins jornalísticos e de crítica cultural.
        </p>

        <h2>2. Independência editorial, reviews e transparência comercial</h2>
        <p>
          O acesso ao Aether Geek é gratuito ao leitor. Reviews expressam avaliação editorial
          independente no momento da publicação. Em conformidade com o Código de Defesa do Consumidor
          (Art. 36) e as diretrizes do CONAR, não publicamos publieditorial disfarçado de notícia
          nem comercializamos notas de review. Caso o portal venha a veicular parcerias comerciais,
          patrocínios ou links de afiliados, eles serão identificados de forma destacada e
          acompanhados de documentação fiscal regular (CNPJ e emissão de NFS-e conforme a legislação
          tributária brasileira aplicável).
        </p>

        <h2>3. Atualizações e correções</h2>
        <p>
          Preços, datas de lançamento e especificações técnicas podem mudar após a publicação.
          Quando corrigimos um erro factual, mantemos registro público na própria matéria e na página
          de <Link href="/correcoes">Correções</Link>. Confira sempre a fonte oficial linkada no
          texto antes de tomar decisões de compra.
        </p>

        <h2>4. Newsletter e privacidade</h2>
        <p>
          A assinatura da newsletter é gratuita, baseada em consentimento explícito e cancelável a
          qualquer momento. O tratamento de dados segue integralmente a nossa{' '}
          <Link href="/privacidade">Política de Privacidade (LGPD)</Link>.
        </p>

        <h2>5. Foro e contato</h2>
        <p>
          Para dúvidas, pedidos de direito de resposta, notificações de direitos autorais ou
          correções, escreva para{' '}
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a>.
        </p>
      </div>
    </article>
  );
}
