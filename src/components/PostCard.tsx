import Link from 'next/link';
import type { Post } from '@/lib/content';
import { accentForEditorias, accentVar } from '@/lib/accents';
import { formatDate, scoreLabel } from '@/lib/format';
import PostCover from './PostCover';
import SaveButton from './SaveButton';

/**
 * Card de matéria (DS v1.0, seção 3.5.5): capa 16:9, tag pixelada da
 * editoria no acento dela, título, resumo (3 linhas), metadados mono e
 * botão Salvar funcional (localStorage, aria-pressed).
 */
export default function PostCard({ post }: { post: Post }) {
  const accent = accentVar(accentForEditorias(post.editorias));
  return (
    <article
      className="card group relative flex flex-col overflow-hidden transition-colors"
      style={{ '--c': accent } as React.CSSProperties}
    >
      <div className="absolute right-2 top-2 z-[3]">
        <SaveButton slug={post.slug} title={post.title} />
      </div>
      <Link href={`/materia/${post.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-video overflow-hidden border-b border-line">
          <PostCover
            src={post.cover.src}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <span className="pixel-tag absolute left-3 top-3 z-[2]" style={{ '--c': accent } as React.CSSProperties}>
            [ {post.category.toUpperCase()} ]
          </span>
          {post.review && (
            <span className="glass-badge absolute bottom-3 right-3 px-2.5 py-1 font-pixel text-sm text-gilt">
              {scoreLabel(post.review.score)}/10
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h3 className="text-[clamp(1.05rem,2.4vw,1.2rem)] font-bold leading-[1.22] tracking-[-0.02em] text-primary group-hover:underline group-hover:underline-offset-4">
            {post.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-[0.9rem] leading-relaxed text-secondary">
            {post.subtitle}
          </p>
          <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-4 font-mono text-[0.72rem] text-secondary">
            <span>{post.author}</span>
            <span>{formatDate(post.publishedAt)}</span>
            <span className="ml-auto font-bold text-mint">{post.readTimeMinutes} min</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
