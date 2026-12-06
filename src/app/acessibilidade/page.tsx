import type { Metadata } from 'next';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { OpenPreferencesButton } from '@/components/layout/OpenPreferencesButton';

export const metadata: Metadata = {
  title: 'Declaração de Acessibilidade',
  description:
    'Compromisso do Aether Geek com WCAG 2.2 nível AA e a Lei Brasileira de Inclusão (LBI, Lei nº 13.146/2015).',
};

export default function AcessibilidadePage() {
  return (
    <article className="mx-auto mt-10 max-w-reading">
      <Kicker>WCAG 2.2 AA · LBI LEI Nº 13.146/2015</Kicker>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
        Declaração de Acessibilidade
      </h1>
      <p className="mt-3 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
        O Aether Geek é projetado para atender às diretrizes WCAG 2.2 nível AA e ao Art. 63 da Lei
        Brasileira de Inclusão da Pessoa com Deficiência (Lei nº 13.146/2015).
      </p>
      <Rule variant="thin" className="mt-5" />

      <div className="article-body mt-7">
        <h2>Recursos implementados</h2>
        <ul>
          <li>
            <strong>Navegação completa por teclado:</strong> skip link para o conteúdo principal,
            foco visível em contorno de 2 px em brasa (<code>:focus-visible</code>), busca rápida
            por <code>Ctrl+K</code> / <code>⌘+K</code> e menu mobile com gerenciamento de foco e
            fechamento por <code>Esc</code>.
          </li>
          <li>
            <strong>Contraste verificado em CI:</strong> paleta Papel (claro) e CRT (noite) testada
            para contraste mínimo de 4,5:1 em texto normal e acentos.
          </li>
          <li>
            <strong>Movimento reduzido:</strong> respeito estrito a{' '}
            <code>prefers-reduced-motion: reduce</code> (desliga animações em passos, ticker
            animado e transições) e pausa persistente disponível nas preferências do site.
          </li>
          <li>
            <strong>Semântica e leitores de tela:</strong> landmarks explícitos, hierarquia única de
            títulos, texto alternativo obrigatório em todas as imagens e medidor de nota de review
            com <code>role=&quot;meter&quot;</code> e equivalentes textuais (nunca dependendo apenas da cor).
          </li>
          <li>
            <strong>Ampliação e responsividade:</strong> suporte a zoom de texto até 200% sem perda
            de conteúdo e zero rolagem horizontal de 320 px a desktops largos.
          </li>
        </ul>

        <div className="my-6 border border-[var(--rule)] bg-[var(--paper-alt)] p-4 font-sans">
          <p className="m-0 text-sm font-semibold text-[var(--ink)]">
            Ajuste tema, idioma ou pause o ticker diretamente nas preferências:
          </p>
          <div className="mt-3">
            <OpenPreferencesButton label="Abrir preferências do site" target="site" />
          </div>
        </div>

        <h2>Reporte barreiras de acessibilidade</h2>
        <p>
          Se você encontrar qualquer obstáculo ao navegar ou ler no Aether Geek, escreva para{' '}
          <a href="mailto:redacao@aethergeek.com.br">redacao@aethergeek.com.br</a> descrevendo a
          página e a tecnologia assistiva utilizada. Tratamos correções de acessibilidade com
          prioridade.
        </p>
      </div>
    </article>
  );
}
