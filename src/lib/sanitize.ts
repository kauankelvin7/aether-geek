import sanitizeHtml from 'sanitize-html';

/**
 * Sanitização de HTML editorial por allowlist via parser real (`sanitize-html`)
 * e allowlist de embeds (Seção 9.3 / 11.3).
 */

const EMBED_ALLOWLIST_HOSTS = new Set([
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
  'www.youtube.com',
  'youtube.com',
  'youtu.be',
  'player.vimeo.com',
  'vimeo.com',
]);

const EDITORIAL_SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p',
    'br',
    'h2',
    'h3',
    'h4',
    'blockquote',
    'ul',
    'ol',
    'li',
    'strong',
    'b',
    'em',
    'i',
    'a',
    'code',
    'pre',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'figure',
    'figcaption',
    'hr',
    'sup',
    'sub',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    th: ['scope'],
    td: ['colspan', 'rowspan'],
  },
  allowedSchemes: ['https', 'mailto'],
  allowedSchemesAppliedToAttributes: ['href'],
  disallowedTagsMode: 'discard',
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? '';
      const isExternal = href.startsWith('https://');
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(isExternal ? { rel: 'noopener noreferrer', target: '_blank' } : {}),
        },
      };
    },
  },
};

/** Sanitiza HTML de corpo de matéria com allowlist estrita contra XSS. */
export function sanitizeEditorialHtml(html: string): string {
  return sanitizeHtml(html, EDITORIAL_SANITIZE_OPTIONS);
}

/** Serializa JSON-LD escapando `<` para evitar quebra de tag `</script>`. */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export interface SafeEmbedInfo {
  provider: 'youtube' | 'vimeo';
  embedUrl: string;
  posterUrl?: string;
  originalUrl: string;
}

/**
 * Valida URL de embed contra allowlist e converte YouTube para domínio
 * youtube-nocookie.com por performance e conformidade LGPD (Seção 11.3).
 */
export function resolveSafeEmbed(rawUrl: string): SafeEmbedInfo | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' || !EMBED_ALLOWLIST_HOSTS.has(parsed.hostname)) {
    return null;
  }

  if (parsed.hostname.includes('youtu')) {
    let videoId: string | null = null;
    if (parsed.hostname === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] || null;
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || null;
    } else {
      videoId = parsed.searchParams.get('v');
    }
    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
      originalUrl: rawUrl,
    };
  }

  if (parsed.hostname.includes('vimeo.com')) {
    const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
    const videoId = match?.[1];
    if (!videoId) return null;
    return {
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${videoId}?dnt=1`,
      originalUrl: rawUrl,
    };
  }

  return null;
}
