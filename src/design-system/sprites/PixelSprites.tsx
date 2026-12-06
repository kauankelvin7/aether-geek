import React from 'react';

/**
 * Biblioteca de sprites 2D pixel-art Aether DS (Seção 4.4 / inspirada em fluxo SpriteKiln):
 * Grade 16×16 e 32×32, múltiplos inteiros, shape-rendering="crispEdges",
 * paleta restrita ao sistema (tinta, papel, filete e brasa).
 * Uso estrito: estados vazios, 404 sóbrio, erro e confirmação da newsletter.
 */

export interface SpriteProps {
  /** Múltiplo inteiro: 32, 48, 64 ou 96 */
  size?: 32 | 48 | 64 | 96;
  className?: string;
}

/** 32×32 — Cartucho / jornal desconectado para 404 sóbrio */
export function NotFoundSprite({ size = 64, className = '' }: SpriteProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{ imageRendering: 'pixelated' }}
    >
      {/* Contorno de folha de jornal / cartucho */}
      <rect x="6" y="4" width="20" height="24" fill="var(--paper-alt)" />
      <path
        fill="var(--ink)"
        d="M5 3h22v26H5V3zm2 2v22h18V5H7z"
      />
      {/* Dobra superior e linhas editoriais quebradas */}
      <rect x="9" y="7" width="10" height="2" fill="var(--ink)" />
      <rect x="21" y="7" width="2" height="2" fill="var(--ember)" />
      <rect x="9" y="11" width="14" height="1" fill="var(--rule)" />
      {/* Interrogação pixel central */}
      <path
        fill="var(--ink)"
        d="M13 14h6v2h2v3h-2v2h-2v1h-2v-3h2v-1h2v-2h-4v2h-2v-4zm2 10h2v2h-2v-2z"
      />
      {/* Pixel de faísca solto (assinatura) */}
      <rect x="26" y="3" width="2" height="2" fill="var(--ember)" />
    </svg>
  );
}

/** 32×32 — Lupa sobre papel vazio para busca sem resultado */
export function EmptySearchSprite({ size = 64, className = '' }: SpriteProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{ imageRendering: 'pixelated' }}
    >
      <path
        fill="var(--ink)"
        d="M9 5h10v2h2v2h2v10h-2v2h-2v2H9v-2H7v-2H5V9h2V7h2V5zm0 2v2H7v10h2v2h10v-2h2V9h-2V7H9z"
      />
      <rect x="9" y="9" width="10" height="10" fill="var(--paper-alt)" />
      <rect x="11" y="13" width="6" height="2" fill="var(--rule)" />
      <rect x="17" y="10" width="2" height="2" fill="var(--ember)" />
      {/* Cabo da lupa */}
      <path
        fill="var(--ink)"
        d="M21 21h3v3h3v3h-3v-3h-3v-3z"
      />
    </svg>
  );
}

/** 32×32 — Monitor CRT fora do ar para ErrorState discreto */
export function ErrorSprite({ size = 64, className = '' }: SpriteProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{ imageRendering: 'pixelated' }}
    >
      <path
        fill="var(--ink)"
        d="M3 5h26v18H3V5zm2 2v14h22V7H5zm6 18h10v2H11v-2zm-3 2h16v2H8v-2z"
      />
      <rect x="6" y="8" width="20" height="12" fill="var(--paper-alt)" />
      {/* Exclamação pixel em brasa */}
      <rect x="15" y="10" width="2" height="5" fill="var(--ember)" />
      <rect x="15" y="16" width="2" height="2" fill="var(--ember)" />
      {/* Ruído discreto nos cantos */}
      <rect x="8" y="10" width="2" height="1" fill="var(--rule)" />
      <rect x="22" y="17" width="2" height="1" fill="var(--rule)" />
    </svg>
  );
}

/**
 * 16×16 × 8 quadros — Moeda pixelada girando em CSS steps(8), uma única vez,
 * usada exclusivamente na confirmação da newsletter (Seção 7.1 item 9).
 */
export function NewsletterCoinSprite({ size = 32 }: { size?: 16 | 32 | 48 }) {
  return (
    <span
      className="inline-block shrink-0 overflow-hidden align-middle"
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 128 16"
        width={size * 8}
        height={size}
        shapeRendering="crispEdges"
        className="coin-sprite-strip block"
      >
        {/* Quadro 1: frente cheia */}
        <g transform="translate(0 0)">
          <rect x="4" y="2" width="8" height="12" fill="var(--ember)" />
          <rect x="3" y="4" width="10" height="8" fill="var(--ember)" />
          <rect x="5" y="4" width="6" height="8" fill="var(--paper)" />
          <rect x="7" y="5" width="2" height="6" fill="var(--ink)" />
        </g>
        {/* Quadro 2: rotação 30deg */}
        <g transform="translate(16 0)">
          <rect x="5" y="2" width="6" height="12" fill="var(--ember)" />
          <rect x="4" y="4" width="8" height="8" fill="var(--ember)" />
          <rect x="6" y="4" width="4" height="8" fill="var(--paper)" />
          <rect x="7" y="5" width="2" height="6" fill="var(--ink)" />
        </g>
        {/* Quadro 3: rotação 60deg */}
        <g transform="translate(32 0)">
          <rect x="6" y="2" width="4" height="12" fill="var(--ember)" />
          <rect x="7" y="4" width="2" height="8" fill="var(--paper)" />
        </g>
        {/* Quadro 4: perfil fino */}
        <g transform="translate(48 0)">
          <rect x="7" y="2" width="2" height="12" fill="var(--ink)" />
          <rect x="7" y="4" width="2" height="8" fill="var(--ember)" />
        </g>
        {/* Quadro 5: rotação 120deg */}
        <g transform="translate(64 0)">
          <rect x="6" y="2" width="4" height="12" fill="var(--ember)" />
          <rect x="7" y="4" width="2" height="8" fill="var(--paper)" />
        </g>
        {/* Quadro 6: rotação 150deg */}
        <g transform="translate(80 0)">
          <rect x="5" y="2" width="6" height="12" fill="var(--ember)" />
          <rect x="4" y="4" width="8" height="8" fill="var(--ember)" />
          <rect x="6" y="4" width="4" height="8" fill="var(--paper)" />
          <rect x="7" y="5" width="2" height="6" fill="var(--ink)" />
        </g>
        {/* Quadro 7: frente com faísca */}
        <g transform="translate(96 0)">
          <rect x="4" y="2" width="8" height="12" fill="var(--ember)" />
          <rect x="3" y="4" width="10" height="8" fill="var(--ember)" />
          <rect x="5" y="4" width="6" height="8" fill="var(--paper)" />
          <rect x="7" y="5" width="2" height="6" fill="var(--ink)" />
          <rect x="13" y="1" width="2" height="2" fill="var(--ember)" />
        </g>
        {/* Quadro 8: repouso com check confirmado */}
        <g transform="translate(112 0)">
          <rect x="4" y="2" width="8" height="12" fill="var(--moss)" />
          <rect x="3" y="4" width="10" height="8" fill="var(--moss)" />
          <rect x="5" y="4" width="6" height="8" fill="var(--paper)" />
          <path fill="var(--moss)" d="M6 8h1v1h1v1h1V9h1V7h1v2h-1v1H9v1H7V9H6V8z" />
        </g>
      </svg>
    </span>
  );
}
