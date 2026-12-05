/** Helpers puros de formatação — seguros para Client Components (sem fs/node). */

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}

export function scoreLabel(score: number): string {
  return score.toFixed(1).replace('.', ',');
}
