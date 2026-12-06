import type { Metadata } from 'next';
import Link from 'next/link';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { OpenPreferencesButton } from '@/components/layout/OpenPreferencesButton';

export const metadata: Metadata = {
  title: 'Política de Cookies (LGPD e Google AdSense)',
  description:
    'Como o Aether Geek usa cookies, armazenamento local, Google Consent Mode v2 e Google AdSense em conformidade com a LGPD (Lei nº 13.709/2018).',
};

export default function CookiesPage() {
  return (
    <article className="mx-auto mt-10 max-w-reading pb-8">
      <Kicker accent="ember">LGPD · GOOGLE CONSENT MODE V2</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Política de Cookies
      </h1>
      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]">
        Última atualização: 5 de dezembro de 2026 · Controlador: Aether Geek (Redação Editorial)
      </p>
      <Rule variant="thin" className="mt-5" />

      <div className="article-body mt-7">
        <p>
          Esta Política de Cookies explica o que são cookies e tecnologias equivalentes (como{' '}
          <code>localStorage</code>), quais categorias utilizamos no <strong>Aether Geek</strong>,
          como funciona a exibição de anúncios via <strong>Google AdSense</strong> com{' '}
          <strong>Google Consent Mode v2</strong> e como você pode gerenciar ou revogar seu
          consentimento a qualquer momento.
        </p>

        <h2>1. O que são cookies e armazenamento local</h2>
        <p>
          Cookies são pequenos arquivos de texto gravados no seu navegador quando você visita um
          site. O armazenamento local (<code>localStorage</code>) cumpre função semelhante dentro do
          seu próprio dispositivo, permitindo lembrar escolhas de leitura (como tema claro/escuro,
          idioma e sua lista de matérias salvas) sem exigir login ou cadastro.
        </p>

        <h2>2. Categorias de cookies utilizados</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Categoria</th>
                <th>Identificadores / Provedor</th>
                <th>Finalidade</th>
                <th>Duração</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Essenciais (sempre ativos)</strong>
                </td>
                <td>
                  <code>aether-theme</code>, <code>aether-locale</code>, <code>aether-saved</code>,{' '}
                  <code>aether-ticker-paused</code>, <code>aether-cookie-consent-v1</code>,{' '}
                  <code>aether_consent</code> (Aether Geek)
                </td>
                <td>
                  Preserva tema Papel/CRT, idioma selecionado, pausa do ticker, lista de salvos e o
                  registro da sua escolha de consentimento.
                </td>
                <td>Persistente (até 180 dias para o cookie de consentimento)</td>
              </tr>
              <tr>
                <td>
                  <strong>Desempenho e Métricas</strong>
                </td>
                <td>
                  <code>analytics_storage</code> (Consent Mode v2 — somente após consentimento)
                </td>
                <td>
                  Medição agregada e anônima de audiência, leitura e velocidade das páginas para
                  orientar a pauta e a performance.
                </td>
                <td>Sessão até 13 meses (quando autorizado)</td>
              </tr>
              <tr>
                <td>
                  <strong>Publicidade e Google AdSense</strong>
                </td>
                <td>
                  <code>ad_storage</code>, <code>ad_user_data</code>,{' '}
                  <code>ad_personalization</code> (Google LLC / Google AdSense — somente após
                  consentimento)
                </td>
                <td>
                  Veiculação, limitação de frequência, prevenção a fraude e personalização de
                  anúncios que financiam o jornalismo independente.
                </td>
                <td>Até 13 meses, conforme política do Google</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. Publicidade de terceiros e Google AdSense</h2>
        <p>
          Por padrão, antes da sua escolha no banner de consentimento, todos os sinais não
          essenciais do <strong>Google Consent Mode v2</strong> (<code>ad_storage</code>,{' '}
          <code>ad_user_data</code>, <code>ad_personalization</code> e{' '}
          <code>analytics_storage</code>) permanecem bloqueados (<code>denied</code>).
        </p>
        <p>
          Quando autorizados, fornecedores terceiros, incluindo o <strong>Google</strong>, utilizam
          cookies e <em>web beacons</em> para veicular anúncios com base nas visitas anteriores de
          um usuário a este site ou a outros sites na internet. O uso de cookies de publicidade pelo
          Google permite que ele e seus parceiros exibam anúncios relevantes com base no histórico
          de navegação.
        </p>
        <p>
          Você pode desativar a publicidade personalizada a qualquer momento através das ferramentas
          oficiais de <em>opt-out</em>:
        </p>
        <ul>
          <li>
            <strong>Configurações de Anúncios do Google:</strong>{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://adssettings.google.com
            </a>
          </li>
          <li>
            <strong>Desativação de cookies de fornecedores terceiros (Digital Advertising Alliance):</strong>{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://www.aboutads.info/choices/
            </a>
          </li>
        </ul>

        <h2>4. Como alterar ou revogar seu consentimento (LGPD, Art. 8º, § 5º)</h2>
        <p>
          Você pode revisar, restringir ou revogar seu consentimento gratuitamente e a qualquer
          momento clicando no botão abaixo ou no link fixo{' '}
          <strong>&ldquo;Preferências de Cookies&rdquo;</strong> no rodapé de todas as páginas. Você
          também pode bloquear ou apagar cookies diretamente nas configurações do seu navegador
          (Chrome, Firefox, Safari ou Edge).
        </p>

        <div className="my-6 border border-[var(--rule)] bg-[var(--surface-elevated)] p-4 font-sans">
          <p className="m-0 text-sm font-semibold text-[var(--ink)]">
            Revogue ou ajuste suas escolhas de cookies agora:
          </p>
          <div className="mt-3">
            <OpenPreferencesButton target="cookies" />
          </div>
        </div>

        <h2>5. Direitos do titular (LGPD, Art. 18) e contato</h2>
        <p>
          Nos termos do Art. 18 da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem
          direito a confirmação da existência de tratamento, acesso, correção, anonimização ou
          eliminação de dados, portabilidade, informação sobre compartilhamento e revogação do
          consentimento. Para exercer seus direitos, escreva para{' '}
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a> ou consulte nossa{' '}
          <Link href="/privacidade">Política de Privacidade (LGPD)</Link>.
        </p>
      </div>
    </article>
  );
}
