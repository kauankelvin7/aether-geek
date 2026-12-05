import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SITE_URL,
  formatDate,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
  scoreLabel,
} from '@/lib/content';
import PostCover from '@/components/PostCover';
import PostCard from '@/components/PostCard';
import AttributionBadge from '@/components/AttributionBadge';
import ScoreBar from '@/components/ScoreBar';
import { accentVar, postAccent } from '@/lib/content';

export const revalidate = 3600;

export function generateStaticParams() {
  return getPublishedPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.subtitle,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.subtitle,
      url: `${SITE_URL}/materia/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      section: post.category,
      images: [{ url: post.cover.src, alt: post.cover.alt }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.subtitle },
  };
}

export default async function MateriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();
  const related = getRelatedPosts(post);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': post.review ? 'Review' : 'NewsArticle',
    headline: post.title,
    description: post.subtitle,
    image: [`${SITE_URL}${post.cover.src}`],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: 'Aether Geek', url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/materia/${post.slug}`,
    ...(post.review
      ? {
          itemReviewed: { '@type': 'VideoGame', name: post.title.replace(/^Review:\s*/, '') },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: post.review.score,
            bestRating: 10,
          },
        }
      : {}),
  };

  return (
    <article className="mt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-reading">
        <p>
          <Link
            href={`/editoria/${post.editorias[0]}`}
            className="pixel-tag inline-block hover:underline"
            style={{ '--c': accentVar(postAccent(post)) } as React.CSSProperties}
          >
            [ {post.category.toUpperCase()} ]
          </Link>
        </p>
        <h1 className="mt-4 text-[clamp(1.7rem,5vw,2.7rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-primary">
          {post.title}
        </h1>
        <p className="mt-4 text-[clamp(1.02rem,2.4vw,1.2rem)] leading-relaxed text-secondary">{post.subtitle}</p>
        <p className="mt-5 border-y border-line py-3 font-mono text-[0.8rem] text-secondary">
          Por <span className="text-primary">{post.author}</span> · {formatDate(post.publishedAt)} ·{' '}
          {post.readTimeMinutes} min de leitura
          {post.review && (
            <>
              {' '}· Nota <strong className="text-primary">{scoreLabel(post.review.score)}/10</strong>
            </>
          )}
        </p>
      </div>

      <figure className="mx-auto mt-8 max-w-4xl">
        <div className="cover-frame relative aspect-video overflow-hidden border border-line">
          <PostCover
            src={post.cover.src}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
          />
        </div>
        <figcaption className="mt-3 text-sm text-secondary">
          {post.cover.caption} <span className="text-primary">Foto: {post.cover.credit}.</span>
        </figcaption>
      </figure>

      <div
        className="article-body mx-auto mt-10 max-w-reading"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />

      {post.review && (
        <section aria-labelledby="veredito" className="card mx-auto mt-10 max-w-reading p-6">
          <h2 id="veredito" className="text-xl font-bold text-primary">
            Veredito — <span className="font-pixel text-gilt">{scoreLabel(post.review.score)}/10</span>
          </h2>
          <div className="mt-4">
            <ScoreBar score={post.review.score} />
          </div>
          <p className="mt-3 leading-relaxed text-secondary">{post.review.verdict}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-sm font-bold text-mint">+ Prós</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary">
                {post.review.pros.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-sm font-bold text-ember">− Contras</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-secondary">
                {post.review.cons.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto mt-10 max-w-reading">
        <AttributionBadge post={post} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionadas" className="mt-16">
          <h2 id="relacionadas" className="text-2xl font-bold tracking-tight text-primary">
            Relacionadas
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
