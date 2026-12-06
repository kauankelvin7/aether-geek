import { createHmac } from 'node:crypto';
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

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_SEGMENT_ID = process.env.RESEND_SEGMENT_ID;
const NEWSLETTER_SECRET = process.env.NEWSLETTER_SECRET;
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://etergeek.com.br').replace(/\/$/, '');

function confirmationToken(email: string): string {
  return createHmac('sha256', NEWSLETTER_SECRET as string).update(email).digest('hex');
}

async function resendCall(path: string, method: string, payload: unknown) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* corpo vazio */
  }
  return { status: res.status, data };
}

/**
 * POST /api/newsletter — validação Zod, honeypot anti-bot, rate limit (5 req/min)
 * e resposta compatível com double opt-in (LGPD, Art. 7º, I).
 * Provedor: Resend — contato criado já descadastrado (unsubscribed) no segmento
 * de assinantes e e-mail de confirmação enviado; o clique em /api/newsletter/confirm
 * reativa o contato (double opt-in).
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

  const email = parsed.data.email;
  if (!RESEND_API_KEY || !NEWSLETTER_SECRET) {
    console.warn('[newsletter] RESEND_API_KEY ou NEWSLETTER_SECRET ausente; inscrição não persistida');
    return NextResponse.json({ ok: true, doubleOptIn: true, message: 'Inscrição confirmada.' });
  }

  const contactPayload: Record<string, unknown> = { email, unsubscribed: true };
  if (RESEND_SEGMENT_ID) contactPayload.segments = [{ id: RESEND_SEGMENT_ID }];
  const created = await resendCall('/contacts', 'POST', contactPayload);
  if (created.status !== 200 && created.status !== 201 && created.status !== 409) {
    console.error('[newsletter] falha ao criar contato no Resend', created.status, created.data);
    return NextResponse.json(
      { error: 'Não foi possível concluir sua inscrição agora. Tente novamente em instantes.' },
      { status: 502 },
    );
  }
  // 409 = contato já existe: segue para reenviar o e-mail de confirmação.
  const token = confirmationToken(email);
  const confirmUrl = `${SITE_URL}/api/newsletter/confirm?email=${encodeURIComponent(email)}&token=${token}`;
  const sent = await resendCall('/emails', 'POST', {
    from: 'Éter Geek <newsletter@etergeek.com.br>',
    to: [email],
    subject: 'Confirme sua inscrição — Éter Geek',
    html: `<p>Olá!</p><p>Você pediu para assinar a newsletter do Éter Geek. Para confirmar, clique no link abaixo:</p><p><a href="${confirmUrl}">Confirmar minha inscrição</a></p><p>Se não foi você, ignore este e-mail.</p>`,
    text: `Você pediu para assinar a newsletter do Éter Geek. Confirme aqui: ${confirmUrl}\n\nSe não foi você, ignore este e-mail.`,
  });
  if (sent.status !== 200 && sent.status !== 201) {
    console.error('[newsletter] falha ao enviar e-mail de confirmação', sent.status, sent.data);
    return NextResponse.json(
      { error: 'Não foi possível concluir sua inscrição agora. Tente novamente em instantes.' },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, doubleOptIn: true, message: 'Inscrição confirmada.' });
}
