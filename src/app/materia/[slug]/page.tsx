import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SITE_URL,
  ensurePostsLoaded,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { absoluteCoverImageUrl, coverImageUrl } from '@/lib/cover';
import { editoriaKicker, editoriaLabel } from '@/lib/editorias';
import { safeJsonLd, sanitizeEditorialHtml } from '@/lib/sanitize';
import { extractTocAndInjectIds } from '@/lib/toc';
import { splitArticleHtmlForAds } from '@/lib/article-slots';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import PostCover from '@/components/PostCover';
import { ReadingProgress } from '@/components/layout/ReadingProgress';
import { Byline } from '@/components/editorial/Byline';
import { Ficha } from '@/components/editorial/CredibilityBlocks';
import { ReviewScore } from '@/components/editorial/ReviewScore';
import { ProsCons } from '@/components/editorial/ProsCons';
import { AffiliateLinksRow } from '@/components/editorial/AffiliateLinksRow';
import { SourcesBox } from '@/components/editorial/SourcesBox';
import { CorrectionNotice } from '@/components/editorial/CorrectionNotice';
import { BodyBlocks } from '@/components/editorial/BodyBlocks';
import { StoryCard } from '@/components/editorial/StoryCard';
import { ArticleToc } from '@/components/editorial/ArticleToc';
import { ArticleEndNewsletter } from '@/components/editorial/ArticleEndNewsletter';
import { TrackView } from '@/components/analytics/Track';
import { AdSlot } from '@/components/ads/AdSlot';

export const revalidate = 3600;

export async function generateStaticParams() {
  await ensurePostsLoaded();
  return getPublishedPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await ensurePostsLoaded();
  const post = getPostBySlug(slug);
  if (!post) return {};

  const kicker = editoriaKicker(post.editorias[0]);
  const ogUrl = `${SITE_URL}/api/og?title=${encodeURIComponent(post.title)}&kicker=${encodeURIComponent(
    kicker,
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
      section: editoriaLabel(post.editorias[0]),
      // og:image principal é a capa oficial da matéria (base64 no
      // banco servida por /api/covers/<slug>, URL absoluta https —
      // nunca data URI); o card gerado /api/og fica como reserva.
      images: [
        { url: absoluteCoverImageUrl(post), alt: post.cover.alt },
        { url: ogUrl, width: 1200, height: 630, alt: post.title },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.subtitle,
      images: [absoluteCoverImageUrl(post)],
    },
  };
}

export default async function MateriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await ensurePostsLoaded();
  const allPosts = getPublishedPosts();
  const postIndex = allPosts.findIndex((p) => p.slug === slug);
  const post = postIndex >= 0 ? allPosts[postIndex] : undefined;
  if (!post) notFound();

  const prevPost = postIndex < allPosts.length - 1 ? allPosts[postIndex + 1] : null;
  const nextPost = postIndex > 0 ? allPosts[postIndex - 1] : null;
  const related = getRelatedPosts(post, 3);
  const safeHtml = sanitizeEditorialHtml(post.contentHtml);
  const toc = extractTocAndInjectIds(safeHtml, 3);
  const bodySplit = splitArticleHtmlForAds(toc.html);

  const primarySlug = post.editorias[0];
  const primaryLabel = editoriaLabel(primarySlug);
  const primaryKicker = editoriaKicker(primarySlug);

  const reviewedType =
    primarySlug === 'cinema'
      ? 'Movie'
      : primarySlug === 'series'
        ? 'TVSeries'
        : primarySlug === 'tecnologia'
          ? 'Product'
          : 'VideoGame';

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': post.review ? 'Review' : 'NewsArticle',
    headline: post.title,
    description: post.subtitle,
    image: [absoluteCoverImageUrl(post)],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Person', name: post.author, url: `${SITE_URL}/equipe` },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: BRAND.name,
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/materia/${post.slug}`,
    // Alimenta citation no dado estruturado com as fontes verificáveis (Seção 9.2 / 10)
    citation: post.sources.map((s) => ({
      '@type': 'CreativeWork',
      name: s.name,
      url: s.url,
    })),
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
    <article className="py-6 sm:py-12">
      <TrackView slug={post.slug} />
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* Cabeçalho editorial da matéria */}
      <header className="mx-auto max-w-reading">
        {/* Breadcrumb (Seção 9.1) */}
        <nav aria-label="Caminho da matéria" className="mb-2 flex flex-wrap items-center gap-x-2 font-mono text-xs text-[var(--ink-3)]">
          <Link href="/" className="inline-flex min-h-[36px] items-center hover:text-[var(--ink)]">
            Início
          </Link>
          <span aria-hidden="true" className="text-[var(--accent-editorial)]">
            ▸
          </span>
          <Link href={`/editoria/${primarySlug}`} className="inline-flex min-h-[36px] items-center hover:text-[var(--ink)]">
            {primaryLabel}
          </Link>
          {post.review && primarySlug !== 'reviews' ? (
            <>
              <span aria-hidden="true" className="text-[var(--accent-editorial)]">
                ▸
              </span>
              <span>Review</span>
            </>
          ) : null}
        </nav>

        <p>
          <Link href={`/editoria/${primarySlug}`} className="inline-block">
            <Kicker interactive>{primaryKicker}</Kicker>
          </Link>
        </p>

        <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
          {post.title}
        </h1>

        <p className="mt-4 font-serif text-[length:var(--text-lead)] leading-[1.5] text-[var(--ink-2)]">
          {post.subtitle}
        </p>

        <div className="mt-6">
          <Byline post={post} />
        </div>
      </header>

      {/* Mídia de abertura com legenda e crédito obrigatórios */}
      <figure className="mx-auto mt-7 max-w-4xl sm:mt-8">
        <div className="relative aspect-video overflow-hidden border border-[var(--rule)] bg-[var(--paper-sunk)]">
          <PostCover
            src={coverImageUrl(post)}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            priority
            enableHoverZoom={false}
            sizes="(max-width: 1024px) 100vw, 896px"
          />
          <div aria-hidden="true" className="dither-overlay absolute inset-0" />
        </div>
        <figcaption className="editorial-caption">
          {post.cover.caption}{' '}
          <span className="editorial-credit">
            Crédito: {post.cover.credit}
            {post.cover.license ? ` (${post.cover.license})` : ''}.
          </span>
        </figcaption>
      </figure>

      {/* Sumário inline em telas < 1280px quando >= 3 subtítulos H2 */}
      {toc.showToc ? <ArticleToc headings={toc.headings} variant="inline" /> : null}

      {/* Layout editorial: TOC lateral (sticky >= xl) + coluna de leitura 67ch + rail opcional */}
      <div
        className={`mt-10 ${
          toc.showToc
            ? 'xl:grid xl:grid-cols-[minmax(180px,220px)_minmax(0,680px)_1fr] xl:items-start xl:gap-8'
            : 'mx-auto max-w-reading'
        }`}
      >
        {toc.showToc ? (
          <div className="hidden xl:block">
            <ArticleToc headings={toc.headings} variant="rail" />
          </div>
        ) : null}

        <div className="mx-auto w-full max-w-reading xl:mx-0">
          {post.ficha ? <Ficha ficha={post.ficha} /> : null}

          {/* Corpo sanitizado com slots In-Article (desligados por padrão) */}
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

          {/* Blocos estruturados de mídia rica e credibilidade */}
          <BodyBlocks blocks={post.blocks} />

          {/* Placar da Review (20 blocos + Prós/Contras + Veredito) */}
          {post.review ? (
            <section
              id="review-verdict"
              aria-labelledby="veredito"
              className="panel-depth mt-12 space-y-5 border-2 border-[var(--ink)] bg-[var(--paper-sunk)] p-4 sm:p-6"
            >
              <h2 id="veredito" className="sr-only">
                Veredito da Review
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

          {/* Guias e matérias sem review: seção própria de afiliados */}
          {!post.review && post.affiliateLinks && post.affiliateLinks.length > 0 ? (
            <section
              aria-labelledby="onde-encontrar"
              className="panel-depth mt-12 border-2 border-[var(--ink)] bg-[var(--paper-sunk)] p-4 sm:p-6"
            >
              <AffiliateLinksRow links={post.affiliateLinks} />
            </section>
          ) : null}

          {/* Bloco de Fontes verificáveis */}
          <div className="mt-12">
            <SourcesBox post={post} />
          </div>

          {/* Histórico de atualizações e correções (colapsável) */}
          <div className="mt-6">
            <CorrectionNotice
              corrections={post.corrections}
              publishedAt={post.publishedAt}
              updatedAt={post.updatedAt}
            />
          </div>

          {/* Navegação Anterior / Próxima matéria (Seção 9.1) */}
          {prevPost || nextPost ? (
            <nav
              aria-label="Navegação entre matérias"
              className="mt-10 grid gap-4 border-y border-[var(--rule)] py-5 sm:grid-cols-2"
            >
              <div>
                {prevPost ? (
                  <Link href={`/materia/${prevPost.slug}`} className="group block">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-3)]">
                      ← Anterior
                    </span>
                    <p className="mt-1 font-display text-base font-bold leading-snug text-[var(--ink)]">
                      <span className="headline-link">{prevPost.title}</span>
                    </p>
                  </Link>
                ) : null}
              </div>
              <div className="sm:text-right">
                {nextPost ? (
                  <Link href={`/materia/${nextPost.slug}`} className="group block">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-3)]">
                      Próxima →
                    </span>
                    <p className="mt-1 font-display text-base font-bold leading-snug text-[var(--ink)]">
                      <span className="headline-link">{nextPost.title}</span>
                    </p>
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>

        {toc.showToc ? (
          <div className="hidden xl:block">
            <div className="sticky top-20">
              <AdSlot placement="sidebar" />
            </div>
          </div>
        ) : null}
      </div>

      {/* Newsletter inline ao fim da matéria */}
      <ArticleEndNewsletter />

      <div className="mx-auto mt-10 max-w-4xl">
        <AdSlot placement="article-end" />
      </div>

      {/* Matérias relacionadas (3 cards) */}
      {related.length > 0 ? (
        <section aria-labelledby="relacionadas" className="mt-14">
          <Rule variant="double" />
          <h2
            id="relacionadas"
            className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]"
          >
            ▸ Matérias relacionadas
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {related.map((item) => (
              <StoryCard key={item.id} post={item} variant="standard" showSave />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
