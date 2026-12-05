import Link from 'next/link';
import {
  accentVar,
  formatDate,
  getFeaturedReview,
  getHeroPost,
  getPublishedPosts,
  getTrendingPosts,
  postAccent,
} from '@/lib/content';
import PostCover from '@/components/PostCover';
import LatestGrid from '@/components/LatestGrid';
import ReviewSpotlight from '@/components/ReviewSpotlight';
import NewsletterForm from '@/components/NewsletterForm';

export const revalidate = 3600;

export default function HomePage() {
  const hero = getHeroPost();
  const side = getPublishedPosts().filter((p) => p.slug !== hero.slug).slice(0, 3);
  const trending = getTrendingPosts(4);
  const review = getFeaturedReview();
  const all = getPublishedPosts();

  return (
    <>
      {/* Hero editorial: manchete 16:9 + coluna lateral com divisores de 1px */}
      <section aria-label="Manchete principal" className="mt-6 grid gap-8 sm:mt-8 lg:grid-cols-3">
        <article className="lg:col-span-2">
          <Link href={`/materia/${hero.slug}`} className="group block">
            <div className="cover-frame relative aspect-video overflow-hidden border border-line">
              <PostCover
                src={hero.cover.src}
                alt={hero.cover.alt}
                title={hero.title}
                category={hero.category}
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
              <span
                className="pixel-tag absolute left-3 top-3 z-[2]"
                style={{ '--c': accentVar(postAccent(hero)) } as React.CSSProperties}
              >
                [ {hero.category.toUpperCase()} ]
              </span>
            </div>
            <h1 className="mt-5 text-[clamp(1.85rem,4.6vw,3.3rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-primary group-hover:underline group-hover:underline-offset-4">
              {hero.title}
            </h1>
            <p className="mt-3 max-w-reading text-lg leading-relaxed text-secondary">{hero.subtitle}</p>
            <p className="mt-4 font-mono text-[0.8rem] text-secondary">
              Por {hero.author} · {formatDate(hero.publishedAt)} · {hero.readTimeMinutes} min de leitura
            </p>
          </Link>
        </article>

        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-[0.08em] text-secondary">
            Destaques
          </h2>
          <div className="divider mt-2">
            {side.map((p) => (
              <article key={p.slug} className="py-4">
                <Link href={`/materia/${p.slug}`} className="group block">
                  <p
                    className="font-pixel text-[0.65rem]"
                    style={{ color: accentVar(postAccent(p)) }}
                  >
                    [ {p.category.toUpperCase()} ]
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold leading-snug text-primary group-hover:underline group-hover:underline-offset-4">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-secondary">{p.subtitle}</p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Em Alta — grid numerado */}
      <section aria-labelledby="em-alta" className="section">
        <h2 id="em-alta" className="rule-head text-primary">
          <span aria-hidden="true" className="text-ember">▸</span> Em Alta
        </h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/materia/${p.slug}`} className="group flex gap-4">
                <span
                  aria-hidden="true"
                  className="font-pixel text-[2.4rem] leading-none"
                  style={{ color: accentVar(postAccent(p)) }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span
                    className="block font-pixel text-[0.62rem]"
                    style={{ color: accentVar(postAccent(p)) }}
                  >
                    [ {p.category.toUpperCase()} ]
                  </span>
                  <span className="mt-1 block font-semibold leading-snug text-primary group-hover:underline group-hover:underline-offset-4">
                    {p.title}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Review da Semana */}
      {review && (
        <div className="section">
          <ReviewSpotlight post={review} />
        </div>
      )}

      {/* Últimas Matérias */}
      <section aria-labelledby="ultimas" className="section">
        <h2 id="ultimas" className="rule-head text-primary">
          <span aria-hidden="true" className="text-ether">▸</span> Últimas Matérias
        </h2>
        <div className="mt-6">
          <LatestGrid posts={all} />
        </div>
      </section>

      {/* Newsletter */}
      <section
        id="newsletter"
        aria-labelledby="newsletter-titulo"
        className="card section p-5 sm:p-10"
      >
        <div className="max-w-2xl">
          <h2 id="newsletter-titulo" className="text-2xl font-bold tracking-tight text-primary">
            O resumo geek da semana, sem ruído
          </h2>
          <p className="mt-2 leading-relaxed text-secondary">
            Toda semana, as matérias que importam em games, cinema, séries e tecnologia — direto ao
            ponto, com as fontes. Grátis, e você cancela quando quiser.
          </p>
          <div className="mt-5">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
