import { ImageResponse } from 'next/og';

export const runtime = 'edge';

/**
 * Imagem OG dinâmica (Seção 9.3):
 * Monograma 7×7 em pixels + paleta Papel (#F6F2E8) + Tinta (#14141A) + Brasa (#B3361A)
 * e manchete em destaque para compartilhamento social.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (
    searchParams.get('title') ?? 'Contexto, fontes primárias e zero clickbait.'
  ).slice(0, 140);
  const kicker = (searchParams.get('kicker') ?? 'AETHER GEEK').toUpperCase().slice(0, 32);
  const rawScore = searchParams.get('score');
  const parsedScore = rawScore !== null ? Number(rawScore) : NaN;
  const score =
    Number.isFinite(parsedScore) && parsedScore >= 0 && parsedScore <= 10
      ? parsedScore.toFixed(1)
      : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F6F2E8',
          color: '#14141A',
          padding: '56px 64px',
          borderTop: '12px solid #14141A',
          borderBottom: '4px solid #B3361A',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* Topo: Monograma 7×7 + Wordmark */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #B9B3A2',
            paddingBottom: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <svg width="48" height="48" viewBox="0 0 7 7" shapeRendering="crispEdges">
              <path
                fill="#14141A"
                d="M2 0h3v1H2zM1 1h2v1H1zM4 1h2v1H4zM0 2h2v1H0zM5 2h2v1H5zM0 3h7v1H0zM0 4h2v3H0zM5 4h2v3H5z"
              />
              <rect x="6" y="0" width="1" height="1" fill="#B3361A" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '-0.02em' }}>
                Aether Geek
              </span>
              <span style={{ fontSize: '15px', color: '#6B6B72', fontFamily: 'sans-serif' }}>
                Contexto, fontes primárias e zero clickbait
              </span>
            </div>
          </div>

          {score ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                border: '3px solid #14141A',
                padding: '10px 18px',
                backgroundColor: '#EDE7D8',
              }}
            >
              <span style={{ fontSize: '42px', fontWeight: 900, color: '#B3361A' }}>
                {score.replace('.', ',')}
              </span>
              <span style={{ fontSize: '20px', color: '#3A3A40', marginLeft: '6px' }}>/10</span>
            </div>
          ) : null}
        </div>

        {/* Manchete */}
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
            {kicker}
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: title.length > 75 ? '46px' : '58px',
              lineHeight: 1.08,
              fontWeight: 900,
              letterSpacing: '-0.025em',
              color: '#14141A',
            }}
          >
            {title}
          </h1>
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
            color: '#6B6B72',
          }}
        >
          <span>aether-geek.vercel.app</span>
          <span>DIREÇÃO EDITORIAL · FONTES PRIMÁRIAS</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
