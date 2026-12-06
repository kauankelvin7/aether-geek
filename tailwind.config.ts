import type { Config } from 'tailwindcss';

/**
 * Tailwind mapeado nos tokens semânticos do Aether DS (Direção A v1.0).
 * Fonte única em src/design-system/tokens.css — claro (Papel) e noite (CRT)
 * alternam via variáveis CSS sem duplicação de classes `dark:`.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      sm: '600px',
      md: '900px',
      lg: '1200px',
      xl: '1280px',
    },
    borderRadius: {
      none: '0px',
      DEFAULT: '0px',
    },
    extend: {
      colors: {
        surfacePaper: 'var(--surface-paper)',
        surfaceElevated: 'var(--surface-elevated)',
        surfaceGlass: 'var(--surface-glass)',
        inkPrimary: 'var(--ink-primary)',
        inkMuted: 'var(--ink-muted)',
        accentEditorial: 'var(--accent-editorial)',
        ruleHairline: 'var(--rule-hairline)',

        paper: 'var(--paper)',
        paperAlt: 'var(--paper-alt)',
        ink: 'var(--ink)',
        ink2: 'var(--ink-2)',
        ink3: 'var(--ink-3)',
        rule: 'var(--rule)',
        ember: 'var(--ember)',
        moss: 'var(--moss)',
        onEmber: 'var(--on-ember)',
        onInk: 'var(--on-ink)',

        /* Aliases semânticos de compatibilidade */
        void: 'var(--paper)',
        panel: 'var(--paper)',
        panelAlt: 'var(--paper-alt)',
        primary: 'var(--ink)',
        secondary: 'var(--ink-2)',
        subtle: 'var(--ink-3)',
        line: 'var(--rule)',
        accent: 'var(--ember)',
        onAccent: 'var(--on-ember)',
      },
      fontFamily: {
        display: ['var(--font-newsreader)', 'Newsreader', 'Georgia', 'Times New Roman', 'serif'],
        serif: ['var(--font-source-serif)', '"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['var(--font-geist)', 'Geist', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-geist-mono)', '"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        pixel: ['var(--font-geist-mono)', '"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        reading: '65ch',
        shell: '1248px',
      },
      spacing: {
        gutter: '24px',
      },
      transitionDuration: {
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        micro: 'var(--dur-micro)',
        slow: 'var(--dur-slow)',
        xslow: 'var(--dur-xslow)',
      },
      transitionTimingFunction: {
        editorial: 'var(--ease-out)',
        organic: 'var(--ease-organic)',
        stepped: 'var(--ease-step)',
      },
    },
  },
  plugins: [],
};

export default config;
