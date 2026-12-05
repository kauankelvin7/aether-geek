import { NextResponse } from 'next/server';

/** Protege as rotas /api/muse/* e /api/revalidate com a MUSE_API_KEY. */
export function requireMuseKey(request: Request): NextResponse | null {
  const expected = process.env.MUSE_API_KEY;
  if (!expected) {
    return NextResponse.json(
      { error: 'MUSE_API_KEY não configurada no servidor.' },
      { status: 500 },
    );
  }
  const provided = request.headers.get('x-muse-api-key');
  if (!provided || provided !== expected) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }
  return null;
}
