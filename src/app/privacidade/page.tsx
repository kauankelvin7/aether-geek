import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { OpenPreferencesButton } from '@/components/layout/OpenPreferencesButton';

export const metadata: Metadata = {
  title: 'Política de Privacidade (LGPD)',
  description:
    'Como o Éter Geek trata dados pessoais em conformidade com a LGPD (Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).',
};

export default function PrivacidadePage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>LGPD · LEI Nº 13.709/2018</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Política de Privacidade
      </h1>
      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]">
        Última atualização: 6 de dezembro de 2026 · Controlador: Éter Geek (Redação Editorial)
      </p>
      <Rule variant="thin" className="mt-5" />

      <div className="article-body mt-7">
        <p>
          Esta política explica de forma direta quais dados o Éter Geek coleta, com qual base
          legal e como você exerce seus direitos — em conformidade com a Lei Geral de Proteção de
          Dados Pessoais (LGPD, Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).
        </p>

        <h2>1. Princípio da minimização de dados</h2>
        <p>
          A leitura das matérias é 100% aberta e não exige cadastro. Não coletamos CPF, nome
          completo, endereço residencial ou qualquer dado pessoal sensível (Art. 5º, II da LGPD).
          O único dado pessoal coletado voluntariamente é o seu endereço de e-mail quando você
          assina a newsletter semanal.
        </p>

        <h2>2. Finalidade, base legal e retenção</h2>
        <ul>
          <li>
            <strong>Newsletter (Briefing de Sábado):</strong> usamos seu e-mail exclusivamente para
            enviar o resumo editorial semanal. A base legal é o seu <strong>consentimento explícito</strong>{' '}
            (Art. 7º, I da LGPD), confirmado por double opt-in e revogável em 1 clique em qualquer envio.
          </li>
          <li>
            <strong>Segurança e prevenção a abuso:</strong> registros técnicos mínimos de requisição
            podem ser processados temporariamente em memória para limitação de taxa (rate limit) e
            proteção contra spam, com fundamento no legítimo interesse de segurança da plataforma
            (Art. 7º, IX da LGPD e Art. 15 do Marco Civil da Internet).
          </li>
          <li>
            <strong>Retenção:</strong> seu e-mail permanece ativo apenas enquanto você mantiver a
            assinatura; ao cancelar ou solicitar exclusão, os dados são eliminados definitivamente.
          </li>
        </ul>

        <h2>3. Cookies, Google Consent Mode v2 e Google AdSense</h2>
        <p>
          O Éter Geek adota privacidade por padrão (<em>privacy by design</em>) integrada ao{' '}
          <strong>Google Consent Mode v2</strong>: por padrão, todos os cookies de métricas e
          publicidade (<code>ad_storage</code>, <code>ad_user_data</code>,{' '}
          <code>ad_personalization</code> e <code>analytics_storage</code>) iniciam negados (
          <code>denied</code>) e nenhuma publicidade personalizada é ativada sem o seu
          consentimento explícito. Todas as fontes tipográficas são hospedadas diretamente pelo
          próprio site.
        </p>
        <p>
          Utilizamos armazenamento local estritamente necessário no seu navegador para lembrar suas
          escolhas de idioma, tema (Papel/CRT), pausa do ticker e matérias salvas. Quando você
          autoriza cookies de publicidade, o <strong>Google AdSense</strong> e fornecedores
          terceiros podem utilizar cookies e <em>web beacons</em> para veicular anúncios com base em
          visitas anteriores a este e outros sites. Consulte a tabela completa e os links de{' '}
          <em>opt-out</em> na nossa <Link href="/cookies">Política de Cookies</Link>. Vídeos
          incorporados de plataformas externas (como YouTube via domínio{' '}
          <code>youtube-nocookie.com</code>) ficam bloqueados atrás de uma fachada e só carregam
          após o seu clique explícito ou consentimento.
        </p>

        <div className="my-6 border border-[var(--rule)] bg-[var(--surface-elevated)] p-4 font-sans">
          <p className="m-0 text-sm font-semibold text-[var(--ink)]">
            Gerencie suas preferências de privacidade e cookies agora:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <OpenPreferencesButton target="cookies" />
          </div>
        </div>

        <h2>4. Métricas anônimas de leitura (visualizações e cliques)</h2>
        <p>
          Para saber quais matérias são lidas e quais partes do site são usadas, mantemos duas
          contagens agregadas e anônimas — sem identificar quem leu o quê:
        </p>
        <ul>
          <li>
            <strong>Visualizações por matéria:</strong> um contador por matéria (quantas vezes
            cada matéria foi aberta). O navegador conta no máximo 1 visualização por matéria por
            sessão, usando apenas a memória temporária da sessão — nada é guardado entre visitas.
            Essa contagem <strong>não depende de consentimento</strong>, porque não identifica
            ninguém e não usa cookies.
          </li>
          <li>
            <strong>Cliques agregados por tipo:</strong> quantos cliques cada tipo de interação
            recebeu — clique em card de matéria, na matéria de capa, na faixa &ldquo;Em
            Pauta&rdquo;, em link de afiliado, envio da newsletter, compartilhamento, escolha de
            resultado na busca e navegação de editorias. Registramos só o tipo do clique, o slug
            da matéria (quando houver) e o destino público do clique. Esses eventos{' '}
            <strong>só acontecem se você consentir com cookies de analytics</strong> no banner
            de cookies; sem esse consentimento, nenhum clique é enviado.
          </li>
        </ul>
        <p>
          <strong>O que NÃO coletamos nas métricas:</strong> endereço IP, cookies de
          identificação, userAgent, fingerprint, localização, nome, e-mail ou qualquer outro dado
          pessoal. Não usamos identificadores persistentes nem cruzamos as contagens com outros
          dados. Você pode revogar o consentimento de analytics a qualquer momento no botão
          &ldquo;Gerencie suas preferências&rdquo; abaixo — os eventos param imediatamente e as
          contagens já feitas permanecem apenas como números agregados, sem vínculo com você.
        </p>

        <h2>5. Direitos do titular (Art. 18 da LGPD)</h2>
        <p>
          Você pode solicitar a qualquer momento: confirmação da existência de tratamento, acesso aos
          dados, correção de dados incompletos ou desatualizados, eliminação, portabilidade e
          revogação do consentimento. Para exercer qualquer direito, escreva para{' '}
          <a href="mailto:redacao@etergeek.com.br">redacao@etergeek.com.br</a>. Respondemos em
          até 15 dias corridos, conforme o Art. 19 da LGPD.
        </p>

        <h2>6. Encarregado pelo Tratamento de Dados (DPO — Art. 41)</h2>
        <p>
          Encarregado (DPO): <strong>Kauan Kelvin — Redação Éter Geek</strong>. Canal oficial de
          atendimento:{' '}
          <a href="mailto:redacao@etergeek.com.br">redacao@etergeek.com.br</a>. Veja também os{' '}
          <Link href="/termos">Termos de Uso</Link> e a nossa{' '}
          <Link href="/acessibilidade">Declaração de Acessibilidade</Link>.
        </p>
      </div>
    </article>
  );
}
