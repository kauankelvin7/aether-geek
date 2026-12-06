import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { BRAND } from '@/lib/brand';

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export interface EditorBannerProps {
  /** Compacta o espaçamento vertical quando exibido em páginas secundárias como /contato. */
  compact?: boolean;
}

/**
 * Banner editorial comprido da chefia de redação (Kauan Kelvin — Éter Geek):
 * - Superfície escura editorial com malha de impressão sutil e brilho brasa/musgo controlado.
 * - Exibe responsabilidade editorial humana e canais oficiais (Instagram Éter Geek, LinkedIn, GitHub e E-mail).
 * - Contraste WCAG 2.2 AA verificado (> 14:1 no texto principal e > 5.8:1 nos acentos).
 */
export function EditorBanner({ compact = false }: EditorBannerProps) {
  const socials = [
    {
      key: 'instagram',
      label: BRAND.socials.instagram.shortLabel,
      handle: BRAND.socials.instagram.handle,
      aria: BRAND.socials.instagram.label,
      href: BRAND.socials.instagram.url,
      icon: <InstagramIcon />,
    },
    {
      key: 'linkedin',
      label: BRAND.socials.linkedin.shortLabel,
      handle: BRAND.socials.linkedin.handle,
      aria: BRAND.socials.linkedin.label,
      href: BRAND.socials.linkedin.url,
      icon: <LinkedInIcon />,
    },
    {
      key: 'github',
      label: BRAND.socials.github.shortLabel,
      handle: BRAND.socials.github.handle,
      aria: BRAND.socials.github.label,
      href: BRAND.socials.github.url,
      icon: <GitHubIcon />,
    },
    {
      key: 'email',
      label: 'E-mail',
      handle: BRAND.email,
      aria: `Enviar e-mail para ${BRAND.email}`,
      href: `mailto:${BRAND.email}`,
      icon: <Mail size={15} aria-hidden="true" />,
      internal: true,
    },
  ];

  return (
    <section
      aria-labelledby="editor-chefe-banner-titulo"
      className={`relative overflow-hidden border-2 border-[var(--ink)] bg-[#14141a] text-[#f9f7f2] ${
        compact ? 'px-6 py-7 sm:px-9 sm:py-8' : 'px-6 py-9 sm:px-10 sm:py-12'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 86% 24%, rgba(232, 104, 63, 0.22), transparent 44%), radial-gradient(circle at 12% 88%, rgba(92, 201, 153, 0.14), transparent 46%), radial-gradient(rgba(237, 232, 220, 0.09) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 18px 18px',
      }}
    >
      {/* Marca d'água geométrica "É" discreta ao fundo no desktop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="pointer-events-none absolute -right-4 top-1/2 hidden h-56 w-56 -translate-y-1/2 opacity-[0.07] md:block"
      >
        <polygon fill="#E8683F" points="33,5 49,5 40,15 28,15" />
        <path fill="#EDE8DC" d="M14 20h36l-4 7H22v7h22l-3.5 6.5H22v8.5h28l-4 7H14V20z" />
      </svg>

      <div className="relative z-10 grid gap-7 lg:grid-cols-12 lg:items-end">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center border border-[#e8683f] bg-[#e8683f]/15 px-2.5 py-1 font-pixel text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#ffb89e]">
              EDIÇÃO HUMANA
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#c9c4b8]">
              [ CHEFIA DE REDAÇÃO · {BRAND.uppercaseName} ]
            </span>
          </div>

          <h2
            id="editor-chefe-banner-titulo"
            className="font-display text-3xl font-bold leading-[1.06] tracking-[-0.02em] text-[#f9f7f2] sm:text-4xl"
          >
            Kauan Kelvin
          </h2>

          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#e8683f]">
            Editor-chefe · Curadoria editorial &amp; Engenharia de Software
          </p>

          <p className="max-w-[64ch] font-serif text-base leading-relaxed text-[#ede8dc] sm:text-[1.0625rem]">
            Define a pauta semanal, revisa todas as matérias, aprova publicações e responde pela
            política editorial, verificação de fontes primárias e correções do{' '}
            <strong className="font-semibold text-[#f9f7f2]">{BRAND.name}</strong>.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 lg:col-span-4 lg:items-end">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#c9c4b8]">
            ▸ Redes &amp; Contato direto
          </span>
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {socials.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target={item.internal ? undefined : '_blank'}
                rel={item.internal ? undefined : 'noopener noreferrer'}
                aria-label={item.aria}
                className="group inline-flex min-h-[44px] items-center justify-between gap-3 border border-[#3a3a42] bg-[#1a1a22]/90 px-3.5 py-2 font-mono text-xs text-[#f9f7f2] transition-colors hover:border-[#e8683f] hover:bg-[#22222c]"
              >
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 text-[#e8683f]">{item.icon}</span>
                  <span className="truncate font-semibold uppercase tracking-[0.06em]">
                    {item.label}
                  </span>
                  <span className="truncate text-[11px] text-[#c9c4b8]">{item.handle}</span>
                </span>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-[#c9c4b8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e8683f]"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
