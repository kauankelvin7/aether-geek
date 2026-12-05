import Link from 'next/link';
import type { Post } from '@/lib/content';
import { scoreLabel } from '@/lib/format';
import PostCover from './PostCover';
import ScoreBar from './ScoreBar';

/**
 * Review da Semana (DS v1.0, seção 3.5.4): 1 coluna no mobile, 2 no
 * desktop; nota numérica pixelada em gilt, barra visual proporcional,
 * veredito, prós/contras e CTA direto.
 */
export default function ReviewSpotlight({ post }: { post: Post }) {
  if (!post.review) return null;
  const { score, verdict, pros, cons } = post.review;
  return (
    <section id="review-semana" aria-labelledby="review-semana-titulo" className="card overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-video lg:aspect-auto lg:min-h-[320px]">
          <PostCover
            src={post.cover.src}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="pixel-tag" style={{ '--c': 'var(--accent-gilt)' } as React.CSSProperties}>
              [ REVIEW DA SEMANA ]
            </p>
            <p className="text-right leading-none">
              <span className="font-pixel text-[2.4rem] leading-none text-gilt">
                {scoreLabel(score)}
              </span>
              <span className="font-pixel text-[0.9rem] text-secondary">/10</span>
            </p>
          </div>
          <div className="mt-4">
            <ScoreBar score={score} />
          </div>
          <h2
            id="review-semana-titulo"
            className="mt-4 text-[clamp(1.4rem,3vw,2rem)] font-bold leading-[1.12] tracking-[-0.02em] text-primary"
          >
            {post.title}
          </h2>
          <p className="mt-3 border-l-[3px] border-gilt py-1 pl-4 leading-relaxed text-secondary">
            {verdict}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-sm font-bold text-mint">+ Prós</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-secondary">
                {pros.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden="true" className="text-mint">+</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-sm font-bold text-ember">− Contras</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-secondary">
                {cons.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span aria-hidden="true" className="text-ember">−</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Link href={`/materia/${post.slug}`} className="btn-pixel pri mt-6">
            Ler a review completa →
          </Link>
        </div>
      </div>
    </section>
  );
}
