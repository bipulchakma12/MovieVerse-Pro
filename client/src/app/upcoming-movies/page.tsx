import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Film, Star, Calendar, Play, Clock } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import {
  buildCategoryMetadata,
  buildCategoryBreadcrumb,
  buildCategoryCollectionJsonLd,
} from '@/utils/categorySeo';
import { fetchCollectionItems } from '@/utils/collectionData';
import type { CollectionSource } from '@/data/collections';
import { SITE_URL } from '@/utils/sitemap';

const SLUG = 'upcoming-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Upcoming Movies 2026/2027 — Expected Release Dates, Cast & Where to Watch';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Upcoming Movies 2026/2027 — Expected Release Dates, Cast & Where to Watch | MovieVerse Pro',
  description: 'Track upcoming movies for 2026 and 2027, including The Odyssey, Avengers: Doomsday, Spider-Man: Brand New Day, Avengers: Secret Wars and Shrek 5. Expected release dates, cast and where to watch.',
  keywords: ['upcoming movies', 'upcoming movies 2026', 'upcoming movies 2027', 'new movie releases', 'movie release dates', 'movies coming soon', 'most anticipated movies 2027'],
};

const SOURCE: CollectionSource = {
  kind: 'upcoming',
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Upcoming Movies',
  });
}

export default async function UpcomingMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Upcoming Movies',
      canonicalPath: CANONICAL_PATH,
      categoryHome: 'movies',
    }),
    buildCategoryCollectionJsonLd({
      heading: HEADING,
      description: CONFIG.description,
      canonicalPath: CANONICAL_PATH,
      itemCount: items.length,
      items: items.map((item) => ({ title: item.title, href: item.href })),
    }),
  ];

  const relatedLinks = [
    { label: 'The Odyssey', href: '/collections/the-odyssey' },
    { label: 'Avengers: Doomsday', href: '/collections/avengers-doomsday' },
    { label: 'Spider-Man: Brand New Day', href: '/collections/spider-man-brand-new-day' },
    { label: 'Movies 2025', href: '/collections/movies-2025' },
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
        <span className="text-slate-200 font-semibold truncate">{HEADING}</span>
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
              <Clock className="w-3 h-3" /> Coming soon
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            {HEADING}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {CONFIG.description}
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
            <Film className="w-4 h-4 text-brand-400" /> About upcoming movies
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The biggest films are often the ones you have to wait for. This release radar collects upcoming movies
            with confirmed dates, teaser trailers, cast lists and everything we know so far. Titles are sourced
            from TMDB's upcoming releases list and update automatically.
          </p>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Bookmark this page — it refreshes as new trailers and release dates drop. When a film finally arrives,
            its detail page will link straight to the stream. Release dates can change as studios adjust schedules,
            so check each movie page for the latest confirmed information.
          </p>
        </div>

        <aside className="rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 space-y-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">What to expect</h2>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2"><Play className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" /> Official trailers when available</li>
            <li className="flex items-start gap-2"><Calendar className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" /> Release dates from TMDB</li>
            <li className="flex items-start gap-2"><Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" /> Cast and crew details</li>
            <li className="flex items-start gap-2"><Clock className="w-3.5 h-3.5 text-cyan-400 mt-0.5 flex-shrink-0" /> Auto-updating release radar</li>
          </ul>
        </aside>
      </section>

      {/* Poster grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-brand-500" />
            {items.length} Upcoming Movies
          </h2>
          <span className="text-[11px] text-slate-400">Coming soon</span>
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
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                  loading="lazy"
                  decoding="async"
                />

                <div
                  className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-md flex items-center gap-1 shadow-md ${
                    item.type === 'tv' ? 'bg-sky-600/90' : 'bg-brand-600/90'
                  }`}
                >
                  {item.type === 'tv' ? <span className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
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
                  <span>Upcoming</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Related collections */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Related collections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-2xl border p-5 text-center transition-all bg-[#14151c] border-white/10 text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Browse</span>
              <span className="mt-1 block text-sm font-black text-slate-200">{link.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
