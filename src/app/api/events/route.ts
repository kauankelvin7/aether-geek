import { z } from 'zod';
import { EVENT_TYPES } from '@/lib/analytics-events';
import { getSupabaseConfig, supabaseRest } from '@/lib/supabase-rest';

/**
 * POST /api/events — registra um clique/interação agregado (tabela `events`:
 * id uuid, type text, slug text, target text, created_at).
 *
 * - `type` é restrito a uma lista fechada (validada com Zod).
 * - SEM PII: o schema é `.strict()` — qualquer campo extra (`ip`,
 *   `userAgent`, `cookie`, etc.) rejeita o body inteiro. Só entram `type`,
 *   `slug` (da matéria, quando houver) e `target` (destino público do
 *   clique: URL de afiliado, editoria, canal de share...). Nenhum dado do
 *   visitante é coletado.
 * - NUNCA retorna 500: validação inválida, Supabase fora ou env ausente
 *   respondem `200 { ok: false }` e logam no servidor.
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const BodySchema = z
  .object({
    type: z.enum(EVENT_TYPES),
    slug: z.string().trim().max(200).refine((s) => s === '' || SLUG_RE.test(s)).optional(),
    target: z.string().trim().max(500).optional(),
  })
  .strict();

function okResponse(ok: boolean): Response {
  return new Response(JSON.stringify({ ok }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return okResponse(false);
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return okResponse(false);
  const { type, slug, target } = parsed.data;

  try {
    if (!getSupabaseConfig()) {
      console.warn('[events] Supabase não configurado; evento descartado', { type });
      return okResponse(false);
    }

    const res = await supabaseRest('/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        type,
        slug: slug && slug.length > 0 ? slug : null,
        target: target && target.length > 0 ? target : null,
      }),
    });

    if (!res || !res.ok) {
      console.error('[events] falha ao inserir evento', { type, status: res?.status });
      return okResponse(false);
    }
    return okResponse(true);
  } catch (error) {
    console.error('[events] erro ao registrar evento', { type, error });
    return okResponse(false);
  }
}
