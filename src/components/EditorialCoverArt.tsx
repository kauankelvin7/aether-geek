const ASCII_ART = String.raw`
  ▄▀█ █▀▀ ▀█▀ █ █ █▀▀ █▀█
  █▀█ ██▄  █  █▀█ ██▄ █▀▄`.trim();

/**
 * Fallback visual editorial com camada ASCII (DS v1.0, seções 2 e 4):
 * quando a capa real falha, o PostCover troca para esta arte — a camada
 * ASCII aparece como assinatura estética contida, sem substituir as
 * capas reais quando elas existem.
 */
export default function EditorialCoverArt({ title, category }: { title: string; category: string }) {
  return (
    <div
      role="img"
      aria-label={title}
      data-fallback="ascii"
      className="flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5"
      style={{
        background:
          'linear-gradient(135deg, color-mix(in srgb, var(--accent-ether) 32%, var(--bg-panel-alt)) 0%, var(--bg-panel-alt) 58%, color-mix(in srgb, var(--accent-ember) 26%, var(--bg-panel-alt)) 100%)',
      }}
    >
      <span className="font-pixel text-[0.62rem] text-primary">[ {category.toUpperCase()} ]</span>
      <pre
        aria-hidden="true"
        className="select-none whitespace-pre font-mono text-[clamp(8px,2vw,13px)] font-bold leading-[1.35] text-primary/80"
      >
        {ASCII_ART}
      </pre>
      <span className="line-clamp-3 text-base font-semibold leading-snug text-primary">{title}</span>
    </div>
  );
}
