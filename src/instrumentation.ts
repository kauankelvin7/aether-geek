/**
 * Warm-up do cache de conteúdo na subida do servidor.
 * Dispara o primeiro refresh do Supabase em background (fire-and-forget);
 * até ele concluir, os getters de conteúdo servem o fallback vazio com
 * log de erro (ver o cabeçalho de src/lib/content.ts). Não bloqueia
 * a subida do servidor nem o primeiro request.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { refreshPostsFromSupabase } = await import('./lib/content');
    void refreshPostsFromSupabase();
  }
}
