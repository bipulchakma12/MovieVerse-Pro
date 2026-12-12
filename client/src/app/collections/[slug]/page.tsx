import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Clock, Film, Play, Sparkles, Star, Tv } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import {
  COLLECTIONS,
  SEARCH_TERMS,
  getCollectionBySlug,
  getRelatedCollections,
  getSearchTermsForSlug,
  type SeoCollection,
} from '@/data/collections';
import { fetchCollectionItems } from '@/utils/collectionData';
import { SITE_URL } from '@/utils/sitemap';

type Params = { slug: string };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const collection = getCollectionBySlug(params.slug);
  if (!collection) {
    return { title: 'Collection not found — MovieVerse Pro' };
  }

  const canonical = `${SITE_URL}/collections/${collection.slug}`;
  const image = `${SITE_URL}/icon-512.png`;
  // Merge the literal search phrases with the curated keyword list so the
  // page is explicitly associated with the queries people actually type.
  const keywords = Array.from(new Set([...collection.keywords, ...getSearchTermsForSlug(collection.slug)]));
  // The Squid Game 2 page is written in Italian, so signal it to Italian
  // searchers with an hreflang alternate as well as the canonical.
  const languages =
    collection.slug === 'squid-game-2-streaming-italiano'
      ? { languages: { 'it-IT': canonical, 'x-default': canonical } }
      : {};

  return {
    title: collection.title,
    description: collection.description,
    keywords,
    alternates: { canonical, ...languages },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      title: collection.title,
      description: collection.description,
      url: canonical,
      siteName: 'MovieVerse Pro',
      type: 'website',
      images: [{ url: image, width: 512, height: 512, alt: collection.heading }],
    },
    twitter: {
      card: 'summary_large_image',
      title: collection.title,
      description: collection.description,
      images: [{ url: image, alt: collection.heading }],
    },
  };
}

function buildStructuredData(collection: SeoCollection, items: Awaited<ReturnType<typeof fetchCollectionItems>>) {
  const pageUrl = `${SITE_URL}/collections/${collection.slug}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/collections` },
        { '@type': 'ListItem', position: 3, name: collection.heading, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: collection.heading,
      description: collection.description,
      url: pageUrl,
      isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => {
          const itemType = item.type === 'tv' ? 'TVSeries' : 'Movie';
          const itemEntity: Record<string, unknown> = {
            '@type': itemType,
            name: item.title,
            image: item.posterUrl,
            ...(item.year ? { datePublished: item.year } : {}),
          };
          if (item.vote_average != null && item.vote_average > 0 && item.vote_count != null && item.vote_count > 0) {
            itemEntity.aggregateRating = {
              '@type': 'AggregateRating',
              ratingValue: String(item.vote_average),
              bestRating: '10',
              ratingCount: item.vote_count,
            };
          }
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: item.title,
            url: `${SITE_URL}${item.href}`,
            item: itemEntity,
          };
        }),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: collection.faq.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ];
}

export default async function CollectionPage({ params }: { params: Params }) {
  const collection = getCollectionBySlug(params.slug);
  if (!collection) notFound();

  const items = await fetchCollectionItems(collection.source, 24);
  const related = getRelatedCollections(collection, 4);
  const ownTerms = getSearchTermsForSlug(collection.slug);
  const relatedSlugs = new Set(related.map((item) => item.slug));
  const relatedTerms = SEARCH_TERMS.filter(
    (term) => term.slug !== collection.slug && relatedSlugs.has(term.slug)
  );
  const moreTerms = SEARCH_TERMS.filter(
    (term) => term.slug !== collection.slug && !relatedSlugs.has(term.slug)
  ).slice(0, 8);
  const relatedSearches = [...relatedTerms, ...moreTerms].slice(0, 16);

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8 sm:space-y-10 animate-fade-in">
      {buildStructuredData(collection, items).map((data, index) => (
        <JsonLd key={index} data={data as Record<string, unknown>} />
      ))}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <Link href="/collections" className="hover:text-brand-400 transition-colors">Browse</Link>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-slate-200 font-semibold truncate">{collection.heading}</span>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-sky-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[10px] font-black uppercase tracking-wider">
              MovieVerse Pro
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1">
              <Clock className="w-3 h-3" /> Updated hourly
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            {collection.heading}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {collection.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/search"
              className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-brand-600/30"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Find a movie
            </Link>
            <Link
              href="/trending"
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              Browse all movies
            </Link>
            <Link
              href="/collections"
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              All collections
            </Link>
          </div>
        </div>
      </header>

      {/* Intro copy — crawlable SEO content */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            About {collection.heading}
          </h2>
          {collection.intro.map((paragraph, index) => (
            <p key={index} className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>

        <aside className="rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 space-y-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">Why stream here</h2>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2"><Play className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" /> Free HD streaming, no download</li>
            <li className="flex items-start gap-2"><Film className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" /> Movies and TV in one catalog</li>
            <li className="flex items-start gap-2"><Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" /> Live ratings and trailers</li>
            <li className="flex items-start gap-2"><Tv className="w-3.5 h-3.5 text-sky-400 mt-0.5 flex-shrink-0" /> Works on mobile, tablet and desktop</li>
          </ul>
        </aside>
      </section>

      {/* Poster grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-brand-500" />
            {items.length > 0 ? `${items.length} titles to stream` : 'Titles to stream'}
          </h2>
          <span className="text-[11px] text-slate-400">Free HD streams</span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#14151c]/60 p-10 text-center space-y-3">
            <p className="text-sm font-bold text-white">We could not load this collection right now.</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              TMDB may be temporarily unavailable. Try again in a moment, or search for the title directly.
            </p>
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-all"
            >
              Search the catalog <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-6">
            {items.map((item, itemIndex) => (
              <article key={`${item.type}-${item.id}`}>
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  title={`Watch ${item.title}${item.year ? ` (${item.year})` : ''} HD Movie Online`}
                  aria-label={`Watch ${item.title}${item.year ? ` (${item.year})` : ''} HD Movie Online`}
                  className="media-card group flex flex-col space-y-2 rounded-xl sm:rounded-2xl overflow-hidden bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-1.5 sm:p-2 shadow-md"
                >
                <div className="relative aspect-[2/3] rounded-lg sm:rounded-xl overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.posterUrl}
                    alt={`${item.title} (${item.year || ''}) Official Poster`}
                    width={342}
                    height={513}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                    loading={itemIndex < 6 ? 'eager' : 'lazy'}
                    fetchPriority={itemIndex < 6 ? 'high' : 'low'}
                    decoding="async"
                  />

                  <div
                    className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-md flex items-center gap-1 shadow-md ${
                      item.type === 'tv' ? 'bg-sky-600/90' : 'bg-brand-600/90'
                    }`}
                  >
                    {item.type === 'tv' ? <Tv className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
                    {item.type === 'tv' ? 'TV' : 'Movie'}
                  </div>

                  {item.rating && (
                    <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[9px] font-bold text-amber-400 flex items-center gap-0.5 shadow">
                      <Star className="w-2.5 h-2.5 fill-amber-400" /> {item.rating}
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/50 transform scale-75 group-hover:scale-100 transition-transform duration-200">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                <div className="px-1">
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-500 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.year && <span>{item.year}</span>}
                    {item.year && <span>•</span>}
                    <span>{item.type === 'tv' ? 'Series' : 'Movie'}</span>
                  </div>
                </div>
              </Link>
            </article>
            ))}
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Frequently asked questions</h2>
        <div className="rounded-2xl border border-white/10 bg-[#14151c] divide-y divide-white/5 overflow-hidden">
          {collection.faq.map((faq) => (
            <details key={faq.q} className="group p-4 sm:p-5">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-bold text-white">
                {faq.q}
                <ChevronRight className="w-4 h-4 text-brand-400 group-open:rotate-90 transition-transform flex-shrink-0" />
              </summary>
              <p className="pt-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Related collections */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Explore more collections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/collections/${item.slug}`}
              className="group rounded-2xl border border-white/10 bg-[#14151c] p-4 hover:border-brand-500/40 hover:bg-[#191a24] transition-all"
            >
              <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2">
                {item.heading}
              </h3>
              <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{item.description}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-400">
                Browse <ChevronRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Exact-match search phrases -> related landing pages. The literal
          query is used as anchor text so search engines can associate each
          phrase with the right URL. */}
      {relatedSearches.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg sm:text-2xl font-bold text-white">Related searches</h2>
          {ownTerms.length > 0 && (
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              This page answers searches for{' '}
              <span className="text-slate-200 font-semibold">{ownTerms.join(' · ')}</span> and more.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {relatedSearches.map((term) => (
              <Link
                key={term.phrase}
                href={term.href}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-300 bg-white/[0.04] border border-white/10 hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 transition-all"
              >
                {term.phrase}
              </Link>
            ))}
            <Link
              href="/collections"
              className="px-3 py-1.5 rounded-full text-[11px] font-bold text-brand-300 bg-brand-500/10 border border-brand-500/30 hover:text-white hover:bg-brand-600 transition-all"
            >
              All collections →
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
