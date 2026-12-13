import type { Metadata } from 'next';
import Link from 'next/link';
import { Star, Film, Play, MessageSquare, ChevronRight } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { buildCategoryMetadata, buildCategoryBreadcrumb } from '@/utils/categorySeo';
import { SITE_URL } from '@/utils/sitemap';

const SLUG = 'movie-reviews';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Movie Reviews & Ratings';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Movie Reviews & Ratings — Latest Film Reviews | MovieVerse Pro',
  description: 'Read original movie reviews and audience ratings on MovieVerse Pro. Honest film criticism, cast breakdowns and streaming guides for new and classic movies.',
  keywords: ['movie reviews', 'film reviews', 'movie ratings', 'best movie reviews', 'film criticism', 'movie review website'],
};

const BREADCRUMB = buildCategoryBreadcrumb({
  breadcrumbLabel: 'Movie Reviews',
  canonicalPath: CANONICAL_PATH,
  categoryHome: 'movies',
});

const COLLECTION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: HEADING,
  description: CONFIG.description,
  url: `${SITE_URL}${CANONICAL_PATH}`,
  isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Movie Reviews',
  });
}

export default function MovieReviewsPage() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8 sm:space-y-10 animate-fade-in">
      <JsonLd data={BREADCRUMB} />
      <JsonLd data={COLLECTION_JSON_LD} />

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
              <Star className="w-3 h-3" /> Original reviews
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
              href="/trending"
              className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-brand-600/30"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Browse movies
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
      <section className="rounded-2xl border border-white/10 bg-[#14151c] p-6 sm:p-8 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brand-400" />
          About our movie reviews
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          MovieVerse Pro publishes original, human-written movie reviews that focus on storytelling,
          direction, performances and the viewing experience. Every review is written for real readers —
          never auto-generated, never copied from other sites, and always fact-checked against the film's
          official credits and release information.
        </p>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Reviews cover new releases, catalogue classics and regional cinema from Hollywood, Bollywood,
          Tollywood, Tamil, Telugu and beyond. Each review links to the movie's detail page where you can
          watch the trailer, check the cast and stream the film in HD.
        </p>
      </section>

      {/* Review categories */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Browse reviews by category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'New Movie Reviews', href: '/collections/new-movies', desc: 'Latest film reviews for recent releases.' },
            { label: '2024 Movie Reviews', href: '/collections/movies-2024', desc: 'Reviews of the best films from 2024.' },
            { label: '2025 Movie Reviews', href: '/collections/movies-2025', desc: 'Reviews of new 2025 releases.' },
            { label: 'Horror Movie Reviews', href: '/collections/horror-movies', desc: 'Reviews of scary and horror films.' },
            { label: 'Action Movie Reviews', href: '/collections/action-movies', desc: 'Reviews of action blockbusters.' },
            { label: 'Bollywood Reviews', href: '/collections/movies-hindi-new', desc: 'Reviews of Hindi-language films.' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border p-5 transition-all bg-[#14151c] border-white/10 hover:border-brand-500/40 hover:bg-[#191a24]"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
                  {item.label}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-colors" />
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* How reviews work */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">How MovieVerse Pro reviews work</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Film className="w-5 h-5 text-brand-400" />, title: 'Original writing', copy: 'Every review is written in-house by our editorial team.' },
            { icon: <Star className="w-5 h-5 text-amber-400" />, title: 'Honest ratings', copy: 'Star ratings reflect the viewing experience, not marketing hype.' },
            { icon: <Play className="w-5 h-5 text-cyan-400" />, title: 'Linked to streams', copy: 'Each review connects to the movie page where you can watch in HD.' },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-[#14151c] p-5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3">
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related collections */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Explore collections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'New Movies', href: '/collections/new-movies' },
            { label: 'Best New Movies', href: '/collections/best-new-movies' },
            { label: 'Movies 2024', href: '/collections/movies-2024' },
            { label: 'Movies 2025', href: '/collections/movies-2025' },
            { label: 'Horror Movies', href: '/collections/horror-movies' },
            { label: 'Action Movies', href: '/collections/action-movies' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border p-5 text-center transition-all bg-[#14151c] border-white/10 text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Browse</span>
              <span className="mt-1 block text-sm font-black text-slate-200">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
