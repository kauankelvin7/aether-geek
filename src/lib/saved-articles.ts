/**
 * Persistência local (zero custo de infraestrutura) da lista "Salvos / Minha Lista" (P2.1).
 * Funções puras testáveis em Node + adaptadores seguros para localStorage no browser.
 */

export const SAVED_STORAGE_KEY = 'aether-saved';
export const SAVED_CHANGE_EVENT = 'aether-saved-change';

export function parseSavedSlugs(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function toggleSavedSlug(
  list: readonly string[],
  slug: string,
): { next: string[]; saved: boolean } {
  const clean = slug.trim();
  if (!clean) return { next: [...list], saved: false };
  if (list.includes(clean)) {
    return { next: list.filter((item) => item !== clean), saved: false };
  }
  return { next: [...list, clean], saved: true };
}

export function removeSavedSlug(list: readonly string[], slug: string): string[] {
  return list.filter((item) => item !== slug);
}

export function readSavedSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseSavedSlugs(window.localStorage.getItem(SAVED_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeSavedSlugs(slugs: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(slugs));
    window.dispatchEvent(new CustomEvent(SAVED_CHANGE_EVENT, { detail: slugs }));
  } catch {
    // storage indisponível (modo privado restrito)
  }
}
