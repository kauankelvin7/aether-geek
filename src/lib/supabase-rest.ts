/**
 * Cliente REST mínimo do Supabase, usado SOMENTE pelas rotas de métricas
 * (`/api/views` e `/api/events`).
 *
 * Por que REST puro em vez de `@supabase/supabase-js`:
 * - evita uma dependência nova só para dois endpoints;
 * - o incremento atômico de views precisa de update condicional
 *   (`PATCH ...?views=eq.N`), que o REST do PostgREST expõe diretamente;
 * - `fetch` global é trivial de mockar nos testes (sem rede).
 *
 * Configuração (somente via variáveis de ambiente — nunca commitar valores):
 * - `SUPABASE_URL` (ou `NEXT_PUBLIC_SUPABASE_URL`): URL do projeto.
 * - `SUPABASE_SERVICE_ROLE_KEY`: chave service_role. É segredo de servidor:
 *   NUNCA usar prefixo `NEXT_PUBLIC_*`, nunca expor ao front. O service_role
 *   contorna o RLS, por isso as rotas validam tudo antes de chamar o banco.
 *
 * Sem as variáveis, `supabaseRest()` retorna `null` e as rotas respondem
 * `200 { ok: false }` sem quebrar a página (métricas são best-effort).
 */

export interface SupabaseRestConfig {
  url: string;
  key: string;
}

export function getSupabaseConfig(): SupabaseRestConfig | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(
    /\/$/,
    '',
  );
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!url || !key) return null;
  return { url, key };
}

/**
 * Chama o REST do Supabase (`/rest/v1/...`) com os headers de auth.
 * Retorna `null` quando o Supabase não está configurado.
 */
export async function supabaseRest(
  path: string,
  init: RequestInit = {},
): Promise<Response | null> {
  const config = getSupabaseConfig();
  if (!config) return null;
  const headers = new Headers(init.headers);
  headers.set('apikey', config.key);
  headers.set('Authorization', `Bearer ${config.key}`);
  return fetch(`${config.url}/rest/v1${path}`, { ...init, headers });
}
