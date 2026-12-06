import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';

const BodySchema = z.object({
  email: z.string().trim().email('E-mail inválido.'),
  company: z.string().optional(), // honeypot
  consent: z.boolean(),
});

function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'local';
}

/**
 * POST /api/newsletter — validação Zod, honeypot anti-bot, rate limit (5 req/min)
 * e resposta compatível com double opt-in (LGPD, Art. 7º, I).
 */
export async function POST(request: Request) {
  const rate = checkRateLimit(`newsletter:${getClientKey(request)}`, {
    limit: 5,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Muitas tentativas em sequência. Aguarde um instante e tente de novo.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Corpo inválido.' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Confira o e-mail digitado.' }, { status: 422 });
  }

  // Honeypot preenchido = bot. Respondemos como sucesso para não ensinar o bot.
  if (parsed.data.company && parsed.data.company.trim().length > 0) {
    return NextResponse.json({ ok: true, message: 'Inscrição confirmada.' });
  }

  if (!parsed.data.consent) {
    return NextResponse.json(
      { error: 'É preciso aceitar a Política de Privacidade para assinar.' },
      { status: 422 },
    );
  }

  // TODO(provedor): disparar e-mail de double opt-in no provedor contratado.
  console.info('[newsletter] nova inscrição registrada (double opt-in pendente de provedor)');
  return NextResponse.json({
    ok: true,
    doubleOptIn: true,
    message: 'Inscrição confirmada.',
  });
}
