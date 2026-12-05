import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como o Aether Geek trata seus dados, em conformidade com a LGPD (Lei nº 13.709/2018).',
};

/** Adaptado das páginas legais do Leve (Privacy.tsx), ajustado para a newsletter do Aether Geek. */
export default function PrivacidadePage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <h1 className="text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-primary">Política de Privacidade</h1>
      <div className="article-body mt-6">
        <p>
          Esta política explica, sem juridiquês desnecessário, quais dados o Aether Geek coleta,
          por quê e quais são os seus direitos — em conformidade com a Lei Geral de Proteção de
          Dados (LGPD, Lei nº 13.709/2018).
        </p>
        <h2>Quais dados coletamos</h2>
        <p>
          O único dado pessoal que pedimos é o seu e-mail, quando você assina a newsletter. Não
          pedimos nome, CPF, endereço ou qualquer dado sensível. A navegação no site não exige
          cadastro.
        </p>
        <h2>Para que usamos</h2>
        <p>
          Seu e-mail serve para uma coisa só: enviar a newsletter semanal do Aether Geek. A base
          legal é o seu consentimento, dado no momento da assinatura. Não vendemos, não alugamos e
          não compartilhamos sua lista com anunciantes.
        </p>
        <h2>Seus direitos</h2>
        <p>
          Você pode pedir a qualquer momento a confirmação, o acesso, a correção ou a exclusão dos
          seus dados, além de revogar o consentimento — basta cancelar a assinatura ou escrever para{' '}
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a>. Respondemos em
          até 15 dias, como manda a LGPD.
        </p>
        <h2>Cookies e medição</h2>
        <p>
          Usamos apenas o estritamente necessário para o site funcionar. Se um dia adotarmos
          medição de audiência, esta página será atualizada antes, explicando o quê e por quê.
        </p>
        <h2>Encarregado de dados</h2>
        <p>
          Dúvidas sobre privacidade: <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a>.
        </p>
      </div>
    </article>
  );
}
