import type { Post } from '@/lib/content';

/**
 * Atribuição jornalística (adaptado do AttributionBadge do CritHit):
 * toda matéria exibe autor e fontes primárias com links verificáveis.
 */
export default function AttributionBadge({ post }: { post: Post }) {
  return (
    <aside aria-label="Fontes e autoria" className="card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">
        Fontes primárias
      </h2>
      <p className="mt-2 text-sm text-secondary">
        Por <span className="text-primary">{post.author}</span> — Aether Geek. Curadoria humana com
        apoio de IA, sempre a partir das fontes oficiais abaixo.
      </p>
      <ul className="mt-3 space-y-2">
        {post.sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-accent underline-offset-4 hover:underline"
            >
              {s.name}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-secondary">
        Foto de capa: {post.cover.credit}.{' '}
        <a href="/sobre" className="underline underline-offset-4">
          Como trabalhamos
        </a>
      </p>
    </aside>
  );
}
