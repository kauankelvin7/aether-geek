import { NextResponse } from 'next/server';
import { z } from 'zod';

const BodySchema = z.object({
  email: z.string().email('E-mail inválido.'),
  company: z.string().optional(), // honeypot
  consent: z.boolean(),
});

/**
 * Newsletter sem provedor externo por enquanto: valida, descarta bots via
 * honeypot e confirma em página. A integração com um provedor real entra
 * como próximo passo (ver MUSE_RULES.md) sem mudar este contrato.
 */
export async function POST(request: Request) {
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
  // TODO(provedor): persistir a inscrição no provedor de e-mail escolhido.
  console.info('[newsletter] nova inscrição registrada (pendente de provedor)');
  return NextResponse.json({ ok: true, message: 'Inscrição confirmada.' });
}
