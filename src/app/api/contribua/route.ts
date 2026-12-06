import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { BRAND } from '@/lib/brand';

// ATENÇÃO: o envio desta rota depende do recebimento em redacao@etergeek.com.br,
// que só funciona após a criação dos registros MX do domínio (hoje inexistentes).
// O Resend envia o e-mail, mas sem MX não há caixa postal para recebê-lo.

const BodySchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome.'),
  email: z.string().trim().email('E-mail inválido.'),
  title: z.string().trim().min(5, 'Informe o título da pauta.'),
  editoria: z.enum(['games', 'cinema', 'series', 'tecnologia', 'reviews']),
  summary: z.string().trim().min(20, 'Conte a pauta em 2–3 frases.'),
  content: z.string().trim().min(10, 'Envie o texto da pauta ou um link de referência.'),
  originality: z.literal(true),
  consent: z.literal(true),
  company: z.string().optional(), // honeypot
});

function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'local';
}

const EDITORIA_LABELS: Record<string, string> = {
  games: 'Games',
  cinema: 'Cinema',
  series: 'Séries',
  tecnologia: 'Tecnologia',
  reviews: 'Reviews',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * POST /api/contribua — validação Zod, honeypot anti-bot, rate limit (5 req/min)
 * e envio via Resend para a redação (LGPD, Art. 7º, I — consentimento explícito).
 */
export async function POST(request: Request) {
  const rate = checkRateLimit(`contribua:${getClientKey(request)}`, {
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
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? 'Confira os campos do formulário.' },
      { status: 422 },
    );
  }

  // Honeypot preenchido = bot. Respondemos como sucesso para não ensinar o bot.
  if (parsed.data.company && parsed.data.company.trim().length > 0) {
    return NextResponse.json({ ok: true, message: 'Pauta recebida.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('[contribua] RESEND_API_KEY ausente; contribuição não enviada');
    return NextResponse.json(
      { error: 'Não foi possível enviar sua pauta agora. Tente novamente em instantes.' },
      { status: 502 },
    );
  }

  const { name, email, title, editoria, summary, content } = parsed.data;
  const editoriaLabel = EDITORIA_LABELS[editoria] ?? editoria;
  const textBody = [
    `Nova contribuição recebida no ${BRAND.name}.`,
    ``,
    `Nome: ${name}`,
    `E-mail: ${email}`,
    `Editoria: ${editoriaLabel}`,
    `Título: ${title}`,
    ``,
    `Resumo:`,
    summary,
    ``,
    `Texto ou link:`,
    content,
    ``,
    `Recebido em: ${new Date().toISOString()}`,
  ].join('\n');
  const htmlBody = [
    `<p>Nova contribuição recebida no ${escapeHtml(BRAND.name)}.</p>`,
    `<ul>`,
    `<li><strong>Nome:</strong> ${escapeHtml(name)}</li>`,
    `<li><strong>E-mail:</strong> ${escapeHtml(email)}</li>`,
    `<li><strong>Editoria:</strong> ${escapeHtml(editoriaLabel)}</li>`,
    `<li><strong>Título:</strong> ${escapeHtml(title)}</li>`,
    `</ul>`,
    `<p><strong>Resumo:</strong></p><p>${escapeHtml(summary).replace(/\n/g, '<br>')}</p>`,
    `<p><strong>Texto ou link:</strong></p><p>${escapeHtml(content).replace(/\n/g, '<br>')}</p>`,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Éter Geek <newsletter@etergeek.com.br>',
      to: [BRAND.email],
      reply_to: email,
      subject: `[Contribuição] ${title}`,
      html: htmlBody,
      text: textBody,
    }),
  });

  if (res.status !== 200 && res.status !== 201) {
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      /* corpo vazio */
    }
    console.error('[contribua] falha ao enviar e-mail para a redação', res.status, data);
    return NextResponse.json(
      { error: 'Não foi possível enviar sua pauta agora. Tente novamente em instantes.' },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, message: 'Pauta recebida.' });
}
