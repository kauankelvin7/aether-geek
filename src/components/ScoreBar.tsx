import { scoreLabel } from '@/lib/format';

/**
 * Barra visual de pontuação proporcional à nota (DS v1.0, seção 3.5.4):
 * trilho de 1px com preenchimento segmentado em dourado (--accent-gilt).
 */
export default function ScoreBar({ score }: { score: number }) {
  const pct = Math.round((score / 10) * 100);
  const blocks = '█'.repeat(Math.round(score)) + '░'.repeat(10 - Math.round(score));
  return (
    <div>
      <div
        className="score-track"
        role="img"
        aria-label={`Nota ${scoreLabel(score)} de 10`}
      >
        <div className="score-fill" style={{ width: `${pct}%` }} />
      </div>
      <p aria-hidden="true" className="mt-1.5 font-mono text-sm tracking-[0.08em] text-gilt">
        {blocks}
        <span className="ml-2 text-secondary">{pct}%</span>
      </p>
    </div>
  );
}
