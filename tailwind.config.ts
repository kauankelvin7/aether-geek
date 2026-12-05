import type { Config } from 'tailwindcss';

/**
 * Tailwind mapeado para os tokens semânticos Neo-Retrô Editorial v1.0.
 * As cores apontam para variáveis CSS (design-tokens.json / globals.css),
 * então claro/escuro trocam sem nenhuma classe `dark:`.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: 'var(--bg-void)',
        panel: 'var(--bg-panel)',
        panelAlt: 'var(--bg-panel-alt)',
        // aliases da etapa anterior → tokens semânticos
        ink: 'var(--bg-void)',
        primary: 'var(--text-ink)',
        secondary: 'var(--text-muted)',
        line: 'var(--border-rule)',
        accent: 'var(--accent-ether)',
        accent2: 'var(--accent-ember)',
        ether: 'var(--accent-ether)',
        ember: 'var(--accent-ember)',
        mint: 'var(--accent-mint)',
        gilt: 'var(--accent-gilt)',
        sky: 'var(--accent-sky)',
        onAccent: 'var(--text-on-accent)',
      },
      fontFamily: {
        sans: [
          '"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', 'system-ui', 'sans-serif',
        ],
        display: [
          '"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', 'system-ui', 'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        pixel: ['Silkscreen', 'monospace'],
      },
      borderRadius: {
        card: '4px',
        panel: '6px',
      },
      maxWidth: {
        reading: '65ch',
        shell: '1200px',
      },
    },
  },
  plugins: [],
};

export default config;
