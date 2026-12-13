import { ensurePostsLoaded, getPostBySlug } from '@/lib/content';
import { getSupabaseConfig, supabaseRest } from '@/lib/supabase-rest';

/**
 * POST /api/views — incrementa a contagem de visualizações de uma matéria.
 *
 * Contrato (tabela `post_views`: slug PK, views bigint, updated_at):
 * - Body: `{ slug }`.
 * - O slug é validado contra os posts existentes (`getPostBySlug`, que é o
 *   adaptador de leitura de posts — funciona com JSON hoje e com Supabase
 *   após a migração do `content.ts`, sem tocar nessa rota).
 * - Incremento ATÔMICO sem race condition: compare-and-swap via PostgREST —
 *   lê `views`, faz `PATCH ...?slug=eq.X&views=eq.N` com `views = N + 1` e
 *   repete (até 5 tentativas) se outra requisição venceu a corrida. A linha
 *   é criada antes com `resolution=ignore-duplicates` (não zera o contador
 *   se ela já existir).
 * - Dedupe por sessão: o FRONT é o responsável (`trackView` em
 *   `src/components/analytics/Track.tsx` guarda os slugs já contados em
 *   sessionStorage e só chama esta rota 1x por slug por sessão). A rota
 *   aceita o incremento sem checar sessão — não há cookie nem IP aqui.
 * - Série temporal (desde 13/12/2026): junto do contador, grava 1 linha
 *   em `events` com type `article_view`, o slug e, em target, só o HOST
 *   do referrer ('direto' quando não há) — é o que permite ver views
 *   por dia e de onde o leitor veio, coisa que o contador agregado do
 *   post_views não guarda. Sem IP, sem userAgent gravado, sem dado
 *   pessoal. Body aceita `{ slug, ref?, notrack? }`: `ref` é o host do
 *   document.referrer (validado como hostname) e `notrack` é o opt-out
 *   das nossas próprias verificações (front grava a flag com
 *   ?eg_notrack=1 e para de contar naquele navegador).
 * - Bots conhecidos (userAgent de crawler/preview) não contam: o UA é
 *   só lido para filtrar, nunca gravado.
 * - NUNCA retorna 500: qualquer erro (validação, Supabase fora, env
 *   ausente) responde `200 { ok: false }` e loga no servidor. A página
 *   nunca pode quebrar por causa de métrica.
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HOST_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
const BOT_UA_RE =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|twitterbot|linkedinbot|headless|lighthouse|pagespeed/i;
const MAX_CAS_ATTEMPTS = 5;

function referrerHost(ref: unknown): string {
  if (typeof ref !== 'string') return 'direto';
  const host = ref.trim().toLowerCase().slice(0, 100);
  return HOST_RE.test(host) ? host : 'direto';
}

async function recordArticleView(slug: string, ref: unknown): Promise<void> {
  // Best-effort: falha aqui não desfaz o contador nem quebra a resposta.
  try {
    await supabaseRest('/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        type: 'article_view',
        slug,
        target: referrerHost(ref),
      }),
    });
  } catch (error) {
    console.error('[views] erro ao gravar article_view', { slug, error });
  }
}

function okResponse(ok: boolean): Response {
  return new Response(JSON.stringify({ ok }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function ensureRow(slug: string): Promise<void> {
  // Cria a linha com views=0 só se ela ainda não existir; se já existir,
  // o conflito é ignorado (nunca sobrescreve o contador).
  await supabaseRest('/post_views', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'resolution=ignore-duplicates,return=minimal',
    },
    body: JSON.stringify({ slug, views: 0 }),
  });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return okResponse(false);
  }

  const slug = (body as { slug?: unknown } | null)?.slug;
  const ref = (body as { ref?: unknown } | null)?.ref;
  const notrack = (body as { notrack?: unknown } | null)?.notrack === true;
  // Opt-out das nossas verificações e crawlers não contam como leitura.
  if (notrack) return okResponse(true);
  if (BOT_UA_RE.test(request.headers.get('user-agent') ?? '')) {
    return okResponse(true);
  }
  await ensurePostsLoaded();
  if (
    typeof slug !== 'string' ||
    slug.length === 0 ||
    slug.length > 200 ||
    !SLUG_RE.test(slug) ||
    !getPostBySlug(slug)
  ) {
    return okResponse(false);
  }

  try {
    // Sem Supabase configurado, a métrica é descartada silenciosamente.
    if (!getSupabaseConfig()) {
      console.warn('[views] Supabase não configurado; view descartada', { slug });
      return okResponse(false);
    }

    await ensureRow(slug);

    for (let attempt = 0; attempt < MAX_CAS_ATTEMPTS; attempt++) {
      const currentRes = await supabaseRest(
        `/post_views?slug=eq.${encodeURIComponent(slug)}&select=views`,
      );
      if (!currentRes || !currentRes.ok) {
        throw new Error(`leitura de post_views falhou (status ${currentRes?.status})`);
      }
      const rows: unknown = await currentRes.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        // Linha sumiu entre o ensure e a leitura: recria e tenta de novo.
        await ensureRow(slug);
        continue;
      }
      const current = (rows[0] as { views?: unknown }).views;
      if (typeof current !== 'number') throw new Error('views inválido no Supabase');

      // Update condicional: só aplica se views ainda for `current`.
      // Se 0 linhas voltarem, outra requisição venceu a corrida — retry.
      const updatedRes = await supabaseRest(
        `/post_views?slug=eq.${encodeURIComponent(slug)}&views=eq.${current}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({ views: current + 1, updated_at: new Date().toISOString() }),
        },
      );
      if (!updatedRes || !updatedRes.ok) {
        throw new Error(`update de post_views falhou (status ${updatedRes?.status})`);
      }
      const updated: unknown = await updatedRes.json();
      if (Array.isArray(updated) && updated.length > 0) {
        await recordArticleView(slug, ref);
        return okResponse(true);
      }
    }

    console.error('[views] não convergiu o incremento após tentativas', { slug });
    return okResponse(false);
  } catch (error) {
    console.error('[views] erro ao registrar view', { slug, error });
    return okResponse(false);
  }
}
