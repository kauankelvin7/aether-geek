import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SITE_URL,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from '@/lib/content';
import { safeJsonLd, sanitizeEditorialHtml } from '@/lib/sanitize';
import { extractTocAndInjectIds } from '@/lib/toc';
import { splitArticleHtmlForAds } from '@/lib/article-slots';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import PostCover from '@/components/PostCover';
import { ReadingProgress } from '@/components/layout/ReadingProgress';
import { Byline } from '@/components/editorial/Byline';
import { ReviewScore } from '@/components/editorial/ReviewScore';
import { ProsCons } from '@/components/editorial/ProsCons';
import { AffiliateLinksRow } from '@/components/editorial/AffiliateLinksRow';
import { SourcesBox } from '@/components/editorial/SourcesBox';
import { CorrectionNotice } from '@/components/editorial/CorrectionNotice';
import { BodyBlocks } from '@/components/editorial/BodyBlocks';
import { StoryCard } from '@/components/editorial/StoryCard';
import { ArticleUiText } from '@/components/editorial/ArticleUiText';
import { ArticleToc } from '@/components/editorial/ArticleToc';
import { ArticleEndNewsletter } from '@/components/editorial/ArticleEndNewsletter';
import { AdSlot } from '@/components/ads/AdSlot';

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

  const ogUrl = `${SITE_URL}/api/og?title=${encodeURIComponent(post.title)}&kicker=${encodeURIComponent(
    post.kicker ?? post.category,
  )}${post.review ? `&score=${encodeURIComponent(post.review.score.toFixed(1))}` : ''}`;

  return {
    title: post.title,
    description: post.subtitle,
    alternates: {
      canonical: `${SITE_URL}/materia/${post.slug}`,
    },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.subtitle,
      url: `${SITE_URL}/materia/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      section: post.category,
      images: [
        { url: ogUrl, width: 1200, height: 630, alt: post.title },
        { url: post.cover.src, alt: post.cover.alt },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.subtitle,
      images: [ogUrl],
    },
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

  const related = getRelatedPosts(post, 3);
  const safeHtml = sanitizeEditorialHtml(post.contentHtml);
  const toc = extractTocAndInjectIds(safeHtml, 3);
  const bodySplit = splitArticleHtmlForAds(toc.html);

  const reviewedType = post.editorias.includes('cinema')
    ? 'Movie'
    : post.editorias.includes('series')
      ? 'TVSeries'
      : post.editorias.includes('tecnologia')
        ? 'Product'
        : 'VideoGame';

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': post.review ? 'Review' : 'NewsArticle',
    headline: post.title,
    description: post.subtitle,
    image: [`${SITE_URL}${post.cover.src}`],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Person', name: post.author, url: `${SITE_URL}/equipe` },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: 'Éter Geek',
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/materia/${post.slug}`,
    ...(post.review
      ? {
          itemReviewed: {
            '@type': reviewedType,
            name: post.review.subject ?? post.title.replace(/^Review:\s*/, ''),
          },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: post.review.score,
            bestRating: 10,
            worstRating: 0,
          },
        }
      : {}),
  };

  return (
    <article className="py-8 sm:py-12">
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* Cabeçalho da matéria */}
      <header className="mx-auto max-w-reading">
        <p>
          <Link href={`/editoria/${post.editorias[0]}`} className="inline-block">
            <Kicker accent="ember">{post.kicker ?? post.category}</Kicker>
          </Link>
        </p>

        <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--ink)]">
          {post.title}
        </h1>

        <p className="mt-4 font-serif text-[var(--text-lead)] leading-[1.5] text-[var(--ink-2)]">
          {post.subtitle}
        </p>

        <div className="mt-6">
          <Byline post={post} />
        </div>
      </header>

      {/* Foto principal com legenda e crédito obrigatório */}
      <figure className="mx-auto mt-8 max-w-4xl">
        <div className="relative aspect-video overflow-hidden border border-[var(--rule)]">
          <PostCover
            src={post.cover.src}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            priority
            enableHoverZoom={false}
            sizes="(max-width: 1024px) 100vw, 896px"
          />
        </div>
        <figcaption className="editorial-caption">
          {post.cover.caption}{' '}
          <span className="editorial-credit">
            <ArticleUiText textKey="coverPhoto" />: {post.cover.credit}
            {post.cover.license ? ` (${post.cover.license})` : ''}.
          </span>
        </figcaption>
      </figure>

      {/* Aviso de correções (quando houver) */}
      {post.corrections && post.corrections.length > 0 ? (
        <div className="mx-auto mt-8 max-w-reading">
          <CorrectionNotice corrections={post.corrections} />
        </div>
      ) : null}

      {/* Sumário colapsável para mobile/tablet (< 1280px) quando >= 3 subtítulos H2 */}
      {toc.showToc ? <ArticleToc headings={toc.headings} variant="inline" /> : null}

      {/* Layout editorial: coluna central de leitura (680-720px) + rail lateral no desktop >= 1280px */}
      <div
        className={`mt-10 ${
          toc.showToc
            ? 'xl:grid xl:grid-cols-[minmax(160px,1fr)_minmax(0,680px)_300px] xl:items-start xl:gap-6'
            : 'xl:grid xl:grid-cols-[minmax(0,700px)_300px] xl:items-start xl:justify-center xl:gap-10'
        }`}
      >
        {toc.showToc ? (
          <div className="hidden xl:block">
            <ArticleToc headings={toc.headings} variant="rail" />
          </div>
        ) : null}

        <div className="mx-auto w-full max-w-reading xl:mx-0 xl:max-w-none">
          {/* Corpo editorial sanitizado com slots In-Article estratégicos (P3.1) */}
          {bodySplit.chunks.map((chunk, idx) => (
            <div key={idx}>
              <div
                className={idx === 0 ? 'article-body article-body--lead' : 'article-body'}
                dangerouslySetInnerHTML={{ __html: chunk }}
              />
              {idx < bodySplit.chunks.length - 1 ? (
                <AdSlot placement="in-article" className="my-8" />
              ) : null}
            </div>
          ))}

          {/* Blocos estruturados opcionais */}
          <BodyBlocks blocks={post.blocks} />

          {/* Bloco de Review (Veredito + Medidor de 10 segmentos + Prós e Contras) */}
          {post.review ? (
            <section
              id="review-verdict"
              aria-labelledby="veredito"
              className="mt-12 space-y-5 border border-[var(--ink)] bg-[var(--surface-elevated)] p-6"
            >
              <h2 id="veredito" className="sr-only">
                <ArticleUiText textKey="reviewVerdictHeading" />
              </h2>
              <ReviewScore
                score={post.review.score}
                subject={post.review.subject}
                platform={post.review.platform}
              />
              <p className="font-serif text-lg leading-relaxed text-[var(--ink)]">
                {post.review.verdict}
              </p>
              <ProsCons pros={post.review.pros} cons={post.review.cons} />
              <AffiliateLinksRow links={post.review.affiliateLinks ?? post.affiliateLinks} />
            </section>
          ) : null}

          {/* Caixa de fontes primárias verificáveis */}
          <div className="mt-12">
            <SourcesBox post={post} />
          </div>
        </div>

        {/* Sticky Sidebar / Rail Desktop (>= 1280px) fora da coluna central de leitura (P3.1) */}
        <div className="hidden xl:block">
          <div className="sticky top-20">
            <AdSlot placement="sidebar" />
          </div>
        </div>
      </div>

      {/* CTA editorial compacto da newsletter ao fim da matéria (P2.2) */}
      <ArticleEndNewsletter />

      {/* Slot Fim do Artigo entre o encerramento da matéria e "Continue lendo" (P3.1) */}
      <div className="mx-auto mt-10 max-w-4xl">
        <AdSlot placement="article-end" />
      </div>

      {/* Matérias relacionadas — "Continue lendo" (P2.2) */}
      {related.length > 0 ? (
        <section aria-labelledby="relacionadas" className="mt-14">
          <Rule variant="strong" />
          <h2
            id="relacionadas"
            className="mt-5 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]"
          >
            <ArticleUiText textKey="continueReading" />
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <StoryCard key={item.id} post={item} variant="secondary" showSave />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
