/**
 * Gerador puro de Sumário (Table of Contents) para matérias longas (P2.3).
 * Extrai subtítulos <h2> do HTML sanitizado, injeta IDs estáveis sem alterar o texto
 * editorial e ativa o sumário automaticamente quando há 3 ou mais subtítulos H2.
 */

export interface TocHeading {
  id: string;
  text: string;
  level: 2;
}

export interface TocResult {
  html: string;
  headings: TocHeading[];
  showToc: boolean;
}

export function stripHtmlTags(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyHeading(text: string): string {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return normalized || 'secao';
}

export function extractTocAndInjectIds(html: string, minHeadings = 3): TocResult {
  const usedIds = new Map<string, number>();
  const headings: TocHeading[] = [];

  const updatedHtml = html.replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (fullMatch, rawAttrs: string | undefined, innerHtml: string) => {
      const text = stripHtmlTags(innerHtml);
      if (!text) return fullMatch;

      const attrs = rawAttrs ?? '';
      const existingIdMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const baseId = existingIdMatch ? existingIdMatch[1] : slugifyHeading(text);

      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      headings.push({ id: uniqueId, text, level: 2 });

      if (existingIdMatch) {
        if (uniqueId === existingIdMatch[1]) {
          return `<h2${attrs}>${innerHtml}</h2>`;
        }
        const replacedAttrs = attrs.replace(
          /\bid\s*=\s*["'][^"']+["']/i,
          `id="${uniqueId}"`,
        );
        return `<h2${replacedAttrs}>${innerHtml}</h2>`;
      }

      return `<h2 id="${uniqueId}"${attrs}>${innerHtml}</h2>`;
    },
  );

  return {
    html: updatedHtml,
    headings,
    showToc: headings.length >= minHeadings,
  };
}
