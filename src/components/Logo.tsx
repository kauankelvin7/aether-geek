/**
 * Marca Aether Geek — prisma em SVG (gradiente éter → céu) + wordmark
 * editorial com bloco pixelado piscante em ember (assinatura Neo-Retrô).
 */
export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Aether Geek">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="prisma-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent-ether)" />
            <stop offset="1" stopColor="var(--accent-sky)" />
          </linearGradient>
        </defs>
        <path d="M32 6 L58 54 L47 54 L32 24 L17 54 L6 54 Z" fill="url(#prisma-g)" opacity="0.92" />
        <path d="M32 6 L32 24 L17 54 L6 54 Z" fill="var(--text-ink)" opacity="0.14" />
        <circle cx="32" cy="11" r="3.2" fill="var(--text-ink)" />
      </svg>
      <span className="text-[1.3rem] font-extrabold leading-none tracking-[-0.04em]">
        Aether<span className="text-ether">Geek</span>
        <span aria-hidden="true" className="blink ml-1.5 inline-block h-[0.62em] w-[0.34em] bg-ember align-baseline" />
      </span>
    </span>
  );
}
