import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import ContribuaForm from '@/components/ContribuaForm';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Contribua — Envie sua pauta',
  description: `Envie uma pauta para o ${BRAND.name}: a redação revisa cada proposta com fontes primárias e responde por e-mail.`,
};

export default function ContribuaPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>REDAÇÃO ABERTA</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Envie sua pauta
      </h1>
      <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        Tem um jogo, filme, série ou hardware que merece contexto em vez de pressa? Conte a pauta
        — a redação revisa cada envio, pode editar o texto e responde por e-mail em até 7 dias.
      </p>
      <Rule variant="double" className="my-6" />

      <div className="article-body">
        <p>
          Publicamos apenas o que passa pela curadoria: fonte primária verificável, ângulo próprio
          e zero clickbait. O envio não garante publicação e não há remuneração — o autor mantém o
          crédito pelo texto. Dúvidas antes de enviar? Fale com a redação em{' '}
          <Link href="/contato">Contato</Link>.
        </p>
      </div>

      <div className="mt-8">
        <ContribuaForm />
      </div>
    </article>
  );
}
