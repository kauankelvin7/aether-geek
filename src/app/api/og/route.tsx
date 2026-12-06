import { ImageResponse } from 'next/og';
import { BRAND } from '@/lib/brand';

export const runtime = 'edge';

/**
 * OG dinâmico do Éter Geek:
 * Monograma geométrico "É" + [ KICKER ] + manchete display + barra de 20 blocos (reviews).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') ?? BRAND.tagline).slice(0, 140);
  const kicker = (searchParams.get('kicker') ?? BRAND.uppercaseName).toUpperCase().slice(0, 32);
  const rawScore = searchParams.get('score');
  const parsedScore = rawScore !== null ? Number(rawScore) : NaN;
  const hasScore = Number.isFinite(parsedScore) && parsedScore >= 0 && parsedScore <= 10;
  const score = hasScore ? parsedScore.toFixed(1) : null;
  const filledBlocks = hasScore ? Math.round((parsedScore / 10) * 20) : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F9F7F2',
          color: '#14141A',
          padding: '52px 64px',
          borderTop: '12px solid #14141A',
          borderBottom: '4px solid #B3361A',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* Topo: Monograma É + Wordmark + Nota */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #B9B3A2',
            paddingBottom: '22px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <svg width="48" height="48" viewBox="0 0 64 64">
              <polygon points="33,5 49,5 40,15 28,15" fill="#B3361A" />
              <path
                fill="#14141A"
                d="M14 20h36l-4 7H22v7h22l-3.5 6.5H22v8.5h28l-4 7H14V20z"
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '34px', fontWeight: 700, letterSpacing: '0.08em' }}>
                {BRAND.uppercaseName}
              </span>
              <span style={{ fontSize: '15px', color: '#595962', fontFamily: 'sans-serif' }}>
                {BRAND.tagline}
              </span>
            </div>
          </div>

          {score ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                border: '3px solid #14141A',
                padding: '8px 18px',
                backgroundColor: '#E8E2D5',
              }}
            >
              <span style={{ fontSize: '42px', fontWeight: 900, color: '#B3361A' }}>
                {score.replace('.', ',')}
              </span>
              <span style={{ fontSize: '20px', color: '#3A3A40', marginLeft: '6px' }}>/10</span>
            </div>
          ) : null}
        </div>

        {/* Manchete + barra de 20 blocos se review */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <span
            style={{
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#B3361A',
              fontFamily: 'monospace',
            }}
          >
            [ {kicker} ]
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: title.length > 75 ? '44px' : '56px',
              lineHeight: 1.08,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#14141A',
            }}
          >
            {title}
          </h1>

          {hasScore ? (
            <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  key={i}
                  style={{
                    width: '28px',
                    height: '14px',
                    border: '2px solid #14141A',
                    backgroundColor: i < filledBlocks ? '#B3361A' : '#F9F7F2',
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>

        {/* Rodapé */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #B9B3A2',
            paddingTop: '18px',
            fontFamily: 'monospace',
            fontSize: '18px',
            color: '#595962',
          }}
        >
          <span>{BRAND.domain}</span>
          <span>EDIÇÃO DIÁRIA · FONTES PRIMÁRIAS</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
