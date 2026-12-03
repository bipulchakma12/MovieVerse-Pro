import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Compass, Film, Flame, Sparkles, Star, Tv } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { COLLECTIONS, COLLECTION_GROUPS, SEARCH_TERM_GROUPS } from '@/data/collections';
import { SITE_URL } from '@/utils/sitemap';

const title = 'Browse Movies & TV Shows — All Collections | MovieVerse Pro';
const description =
  'Explore every MovieVerse Pro collection: new movies, movies 2024 full movie, movies in 2025, free movies, horror, comedy, Tollywood and the biggest upcoming releases.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'movie collections',
    'browse movies',
    'new movies',
    'movies 2024 full movie',
    'movies that are out',
    'movies in 2025',
    'free movies',
    'movies for watch',
    'website for free movies',
    'movies by genre',
    'tollywood movies',
    'to watch tv shows',
    'great tv shows on netflix',
    'tv shows online',
  ],
  alternates: { canonical: '/collections' },
  openGraph: { title, description, url: '/collections', siteName: 'MovieVerse Pro', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

const groupIcon: Record<string, typeof Film> = {
  new: Flame,
  free: Sparkles,
  genres: Star,
  indian: Film,
  tv: Tv,
  spotlight: Compass,
};

const itemListJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'MovieVerse Pro Collections',
  description,
  url: `${SITE_URL}/collections`,
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: COLLECTIONS.length,
    itemListElement: COLLECTIONS.map((collection, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: collection.heading,
      url: `${SITE_URL}/collections/${collection.slug}`,
    })),
  },
};

export default function CollectionsIndexPage() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 space-y-10 animate-fade-in">
      <JsonLd data={itemListJsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400">
        <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-200 font-semibold">Browse</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[10px] font-black uppercase tracking-wider">
            Browse the catalog
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            Movies & TV Shows by Collection
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every MovieVerse Pro collection in one place — new releases, yearly best-of lists, free streaming,
            genre picks, Indian cinema, TV series and spotlight pages for the most-searched titles.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/search"
              className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-all hover:scale-105 active:scale-95"
            >
              Search 50,000+ titles
            </Link>
            <Link
              href="/trending"
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              Trending movies
            </Link>
            <Link
              href="/tv"
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              TV shows
            </Link>
          </div>
        </div>
      </header>

      {COLLECTION_GROUPS.map((group) => {
        const collections = COLLECTIONS.filter((collection) => collection.group === group.key);
        const Icon = groupIcon[group.key] ?? Film;

        return (
          <section key={group.key} className="space-y-4">
            <div className="flex items-start gap-3 border-b border-white/10 pb-3">
              <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-bold text-white">{group.label}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{group.blurb}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {collections.map((collection) => (
                <Link
                  key={collection.slug}
                  href={`/collections/${collection.slug}`}
                  className="group rounded-2xl border border-white/10 bg-[#14151c] p-5 hover:border-brand-500/40 hover:bg-[#191a24] transition-all"
                >
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-brand-300 transition-colors">
                    {collection.heading}
                  </h3>
                  <p className="mt-1.5 text-[11px] sm:text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {collection.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-400">
                    Open collection <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {/* Keyword directory: every exact search phrase used to discover the
          site, linked with the literal query as anchor text. This is the hub
          Google and Bing crawl to understand what each collection answers. */}
      <section className="space-y-5 rounded-3xl border border-white/10 bg-[#14151c] p-5 sm:p-8">
        <div className="space-y-2 border-b border-white/10 pb-4">
          <h2 className="text-lg sm:text-2xl font-bold text-white">
            Popular searches: movies, free streaming and TV shows
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-4xl">
            Looking for new movies, a movies 2024 full movie, movies that are out, movies in 2025, free movies,
            movies for watch, a website for free movies, horror movies, comedies movies, romance in movies,
            scary movies, actions movies, animated movies, funny movies, movies zombies or old movies? Everything
            is one link away. You can also jump to Tollywood movies, movies hindi new, movies tamil new, new telugu
            movies, movies full telugu, to watch tv shows, great tv shows on netflix, where watch game of thrones
            free, squid game streaming or squid game 2 streaming italiano.
          </p>
        </div>

        {SEARCH_TERM_GROUPS.map((group) => (
          <div key={group.label} className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-brand-300">{group.label}</h3>
            <div className="flex flex-wrap gap-2">
              {group.terms.map((term) => (
                <Link
                  key={`${group.label}-${term.phrase}`}
                  href={term.href}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-300 bg-white/[0.04] border border-white/10 hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 transition-all"
                >
                  {term.phrase}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
