import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

/**
 * Comparação em tempo constante via hash SHA-256 + timingSafeEqual
 * para não vazar nem conteúdo nem comprimento do segredo.
 */
export function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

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
  if (!provided || !safeEqual(provided, expected)) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }
  return null;
}
