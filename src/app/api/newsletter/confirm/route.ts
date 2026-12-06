import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://etergeek.com.br').replace(/\/$/, '');

function page(title: string, body: string, status = 200): NextResponse {
  return new NextResponse(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${title} — Éter Geek</title></head><body style="font-family:sans-serif;max-width:560px;margin:10vh auto;padding:0 20px"><h1>${title}</h1><p>${body}</p><p><a href="${SITE_URL}">Voltar ao Éter Geek</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

/** GET /api/newsletter/confirm?email=...&token=... — confirma o double opt-in. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = url.searchParams.get('email');
  const token = url.searchParams.get('token');
  const secret = process.env.NEWSLETTER_SECRET;
  const apiKey = process.env.RESEND_API_KEY;
  if (!email || !token || !secret) {
    return page('Link inválido', 'Este link de confirmação está incompleto. Tente se inscrever novamente no site.', 400);
  }
  const expected = createHmac('sha256', secret).update(email).digest('hex');
  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expected);
  if (tokenBuf.length !== expectedBuf.length || !timingSafeEqual(tokenBuf, expectedBuf)) {
    return page('Link inválido', 'Este link de confirmação não é válido. Tente se inscrever novamente no site.', 400);
  }
  if (!apiKey) {
    return page('Confirmação indisponível', 'A confirmação não está configurada no momento. Tente novamente mais tarde.', 503);
  }
  const res = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ unsubscribed: false }),
  });
  if (!res.ok) {
    console.error('[newsletter] falha ao confirmar contato', res.status);
    return page('Não foi possível confirmar', 'Tente clicar no link novamente em instantes.', 502);
  }
  return page('Inscrição confirmada', 'Você agora assina a newsletter do Éter Geek. Bem-vindo(a) ao éter!');
}
