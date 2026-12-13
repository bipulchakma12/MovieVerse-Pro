import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Film, Star, Calendar, Play, Tv as TvIcon } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import {
  buildCategoryMetadata,
  buildCategoryBreadcrumb,
  buildCategoryCollectionJsonLd,
} from '@/utils/categorySeo';
import { fetchCollectionItems } from '@/utils/collectionData';
import type { CollectionSource } from '@/data/collections';
import { SITE_URL } from '@/utils/sitemap';

const YEARS = [2024, 2025, 2026, 2027] as const;

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return YEARS.map((year) => ({ year: String(year) }));
}

type Params = { year: string };

function yearConfig(year: string) {
  const configs: Record<string, { title: string; description: string; heading: string; keywords: string[] }> = {
    '2024': {
      title: 'Movies 2024 — Watch the Best 2024 Films Online Free | MovieVerse Pro',
      description: 'Browse the best movies of 2024 and watch them online free in HD. Blockbusters, award winners and fan favourites from 2024 all in one place on MovieVerse Pro.',
      heading: 'Movies 2024 — Full Movies to Watch Online',
      keywords: ['movies 2024', '2024 movies', 'best movies 2024', 'new 2024 movies', 'watch 2024 movies online', 'movies of 2024', '2024 full movie'],
    },
    '2025': {
      title: 'Movies 2025 — New 2025 Movies Streaming Online | MovieVerse Pro',
      description: 'Watch new 2025 movies online free in HD. Explore the latest 2025 releases, blockbusters and fan-favourite films on MovieVerse Pro.',
      heading: 'Movies 2025 — New Releases Streaming in HD',
      keywords: ['movies 2025', 'movies of 2025', 'new 2025 movies', '2025 movies', 'watch 2025 movies online', 'new releases 2025'],
    },
    '2026': {
      title: 'Movies 2026 — Ratings, Cast & Where to Watch | MovieVerse Pro',
      description: 'Explore 2026 movies by rating, cast and streaming availability. Find where to watch new 2026 releases in the USA, UK, India and Bangladesh on MovieVerse Pro.',
      heading: 'Movies 2026 — Ratings, Cast & Where to Watch',
      keywords: ['movies 2026', 'new movies 2026', 'movies of 2026', 'new 2026 movies', 'watch 2026 movies online', '2026 movie releases'],
    },
    '2027': {
      title: 'Movies 2027 — Expected Release Dates, Cast & Where to Watch | MovieVerse Pro',
      description: 'Track upcoming 2027 movies with expected release dates, cast, trailers and streaming availability in the USA, UK, India and Bangladesh on MovieVerse Pro.',
      heading: 'Movies 2027 — Expected Release Dates, Cast & Where to Watch',
      keywords: ['movies 2027', 'upcoming movies 2027', 'new movies 2027', 'most anticipated movies 2027', '2027 movie releases'],
    },
  };

  return configs[year] ?? configs['2024'];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const year = params.year;
  const validYears = ['2024', '2025', '2026', '2027'];
  if (!validYears.includes(year)) {
    return { title: 'MovieVerse Pro — Movies by Year' };
  }

  const cfg = yearConfig(year);
  const canonicalPath = `/movies/${year}`;

  return buildCategoryMetadata({
    title: cfg.title,
    description: cfg.description,
    canonicalPath,
    heading: cfg.heading,
    breadcrumbLabel: `${year} Movies`,
  });
}

export default async function YearMoviesPage({ params }: { params: Params }) {
  const year = params.year;
  const validYears = ['2024', '2025', '2026', '2027'];
  if (!validYears.includes(year)) {
    notFound();
  }
  const cfg = yearConfig(year);
  const canonicalPath = `/movies/${year}`;

  const source: CollectionSource = {
    kind: 'discover',
    media: 'movie',
    params: {
      primary_release_year: year,
      sort_by: 'popularity.desc',
      'vote_count.gte': '50',
    },
  };

  const items = await fetchCollectionItems(source, 48);

  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: `${year} Movies`,
      canonicalPath,
      categoryHome: 'movies',
    }),
    buildCategoryCollectionJsonLd({
      heading: cfg.heading,
      description: cfg.description,
      canonicalPath,
      itemCount: items.length,
      items: items.map((item) => ({ title: item.title, href: item.href })),
    }),
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8 sm:space-y-10 animate-fade-in">
      {jsonLd.map((data, index) => (
        <JsonLd key={index} data={data as Record<string, unknown>} />
      ))}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400">
        <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
        <span className="text-slate-500">/</span>
        <Link href="/trending" className="hover:text-brand-400 transition-colors">Movies</Link>
        <span className="text-slate-500">/</span>
        <span className="text-slate-200 font-semibold truncate">{cfg.heading}</span>
      </nav>

      {/* Hero header */}
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-sky-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[10px] font-black uppercase tracking-wider">
              MovieVerse Pro
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {year} releases
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            {cfg.heading}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {cfg.description}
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

      {/* Intro copy */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 space-y-3">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-brand-400" /> About {cfg.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            This page collects the most popular {year} movies tracked by TMDB, sorted by current popularity.
            Whether you missed a theatrical release or want to revisit a favourite, open any poster for the
            trailer, cast, rating and a free HD stream.
          </p>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The list refreshes automatically as new {year} films are released and as audience ratings update.
            Use the genre links on each movie page to explore similar titles from the same year.
          </p>
        </div>

        <aside className="rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 space-y-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">Why stream here</h2>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2"><Play className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" /> Free HD streaming, no download</li>
            <li className="flex items-start gap-2"><Film className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" /> Movies and TV in one catalog</li>
            <li className="flex items-start gap-2"><Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" /> Live ratings and trailers</li>
            <li className="flex items-start gap-2"><span className="mt-0.5 flex-shrink-0">{year}</span> <span className="text-xs text-slate-400 ml-1">Release-year filtered results</span></li>
          </ul>
        </aside>
      </section>

      {/* Poster grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-brand-500" />
            {items.length} {year} Movies to Stream
          </h2>
          <span className="text-[11px] text-slate-400">Free HD streams</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-6">
          {items.map((item) => (
            <Link
              key={`${item.type}-${item.id}`}
              href={item.href}
              aria-label={`Watch ${item.title}`}
              className="media-card group flex flex-col space-y-2 rounded-xl sm:rounded-2xl overflow-hidden bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-1.5 sm:p-2 shadow-md"
            >
              <div className="relative aspect-[2/3] rounded-lg sm:rounded-xl overflow-hidden bg-slate-900">
                <img
                  src={item.posterUrl}
                  alt={`${item.title} poster`}
                  width={342}
                  height={513}
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                  loading="lazy"
                  decoding="async"
                />

                <div
                  className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-md flex items-center gap-1 shadow-md ${
                    item.type === 'tv' ? 'bg-sky-600/90' : 'bg-brand-600/90'
                  }`}
                >
                  {item.type === 'tv' ? <TvIcon className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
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
          ))}
        </div>
      </section>

      {/* Related year pages */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Explore other years</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {YEARS.map((y) => {
            const isCurrent = String(y) === year;
            return (
              <Link
                key={y}
                href={`/movies/${y}`}
                className={`group rounded-2xl border p-5 text-center transition-all ${
                  isCurrent
                    ? 'bg-brand-600/20 border-brand-500/40 text-white'
                    : 'bg-[#14151c] border-white/10 text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider {isCurrent ? 'text-brand-400' : 'text-slate-500'}">
                  {y} Movies
                </span>
                <span className="mt-1 block text-sm font-black {isCurrent ? 'text-white' : 'text-slate-200'}">
                  {isCurrent ? 'Current year' : 'Browse'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
