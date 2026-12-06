import type { Config } from 'tailwindcss';

/**
 * Tailwind v3 mapeado nos tokens semânticos do Aether Geek DS ("Edição Diária").
 * Fonte única em src/design-system/tokens.css.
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
      input: '2px',
    },
    extend: {
      colors: {
        surfacePaper: 'var(--surface-paper)',
        surfaceRaised: 'var(--surface-raised)',
        surfaceElevated: 'var(--surface-elevated)',
        surfaceSunk: 'var(--surface-sunk)',
        surfaceGlass: 'var(--surface-glass)',
        inkPrimary: 'var(--ink-primary)',
        inkMuted: 'var(--ink-muted)',
        accentEditorial: 'var(--accent-editorial)',
        phosphor: 'var(--phosphor)',
        highlight: 'var(--highlight)',
        ruleHairline: 'var(--rule-hairline)',

        paper: 'var(--paper)',
        paperRaised: 'var(--paper-raised)',
        paperAlt: 'var(--paper-alt)',
        paperSunk: 'var(--paper-sunk)',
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
        serif: ['var(--font-newsreader)', 'Newsreader', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['var(--font-geist)', 'Geist', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-geist-mono)', '"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        pixel: ['var(--font-pixelify)', '"Pixelify Sans"', 'var(--font-geist-mono)', 'monospace'],
      },
      maxWidth: {
        reading: '67ch',
        shell: '1240px',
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
        editorial: 'var(--ease-press)',
        organic: 'var(--ease-press)',
        stepped: 'var(--ease-steps)',
      },
    },
  },
  plugins: [],
};

export default config;
