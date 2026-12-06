/**
 * Divisor puro de HTML editorial para inserção estratégica de slots In-Article (P3.1).
 * - In-Article 1: inserido após o 2º parágrafo (ou 3º se o texto tiver >= 5 parágrafos).
 * - In-Article 2: inserido apenas em textos longos (>= 500 palavras ou >= 7 parágrafos),
 *   após o 6º parágrafo, garantindo conteúdo editorial após o slot.
 * - Preserva 100% do HTML original sem reescrever ou truncar uma única letra.
 */

export interface ArticleHtmlSplit {
  chunks: string[];
  wordCount: number;
  paragraphCount: number;
  inArticleSlotsCount: number;
}

export function countEditorialWords(html: string): number {
  const plain = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(' ').length;
}

export function splitArticleHtmlForAds(html: string): ArticleHtmlSplit {
  const wordCount = countEditorialWords(html);
  const closingPositions: number[] = [];
  const regex = /<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    closingPositions.push(match.index + match[0].length);
  }

  const paragraphCount = closingPositions.length;
  if (paragraphCount < 3) {
    return {
      chunks: [html],
      wordCount,
      paragraphCount,
      inArticleSlotsCount: 0,
    };
  }

  // In-Article 1 após o 2º parágrafo (ou 3º em matérias com >= 5 parágrafos)
  const firstIdx = paragraphCount >= 5 ? 2 : 1; // 0-based -> após 3º ou 2º parágrafo
  const splitPoints: number[] = [closingPositions[firstIdx]];

  // In-Article 2 somente em textos longos (>= 500 palavras e >= 7 parágrafos)
  const isLongArticle = wordCount >= 500 && paragraphCount >= 7;
  if (isLongArticle) {
    const secondIdx = Math.min(5, paragraphCount - 2); // após 6º parágrafo, deixando >= 1 parágrafo final
    if (secondIdx > firstIdx) {
      splitPoints.push(closingPositions[secondIdx]);
    }
  }

  const chunks: string[] = [];
  let cursor = 0;
  for (const pos of splitPoints) {
    chunks.push(html.slice(cursor, pos));
    cursor = pos;
  }
  chunks.push(html.slice(cursor));

  return {
    chunks,
    wordCount,
    paragraphCount,
    inArticleSlotsCount: splitPoints.length,
  };
}
