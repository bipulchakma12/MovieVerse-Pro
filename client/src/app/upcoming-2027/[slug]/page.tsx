import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarClock, ChevronRight, ExternalLink, Film, Search, Star, Users } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import { UPCOMING_2027, getUpcoming2027BySlug } from '@/data/upcoming2027';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMovieJsonLd,
  buildUpcomingMetadata,
} from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';
import { WATCH_COUNTRIES } from '@/utils/watchProviders';

type Params = Promise<{ slug: string }> | { slug: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return UPCOMING_2027.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const item = getUpcoming2027BySlug(slug);
  if (!item) return { title: 'Upcoming movie not found — MovieVerse Pro', robots: { index: false, follow: true } };

  return buildUpcomingMetadata({
    title: item.title,
    year: 2027,
    description: `${item.title} is expected on ${item.expectedISO}. Track the expected release date, cast, trailer and where to watch in the USA, UK, India and Bangladesh.`,
    canonicalPath: `/upcoming-2027/${item.slug}`,
  });
}

export default async function Upcoming2027DetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const item = getUpcoming2027BySlug(slug);
  if (!item) notFound();

  const pageUrl = `${SITE_URL}/upcoming-2027/${item.slug}`;
  const movieJsonLd = buildMovieJsonLd({
    title: item.title,
    description: item.synopsis,
    url: pageUrl,
    genres: item.genres,
    cast: item.cast,
    // dateConfirmed is false for every 2027 entry, so we intentionally omit
    // datePublished instead of presenting an expected date as a fact.
    releaseDate: item.dateConfirmed ? item.expectedISO : null,
  });

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd data={movieJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Upcoming Movies', path: '/upcoming-movies' },
          { name: 'Upcoming 2027', path: '/upcoming-2027' },
          { name: `${item.title} (2027)`, path: `/upcoming-2027/${item.slug}` },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(item.faq)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link href="/upcoming-movies" className="hover:text-brand-400">Upcoming Movies</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link href="/upcoming-2027" className="hover:text-brand-400">2027</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <span className="truncate font-semibold text-slate-200">{item.title}</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-brand-500/30 bg-brand-600/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-brand-300">
              {item.franchise}
            </span>
            <span className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">
              <CalendarClock className="h-3 w-3" /> Expected Release Date
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold text-slate-300">
              {item.studio}
            </span>
          </div>

          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {item.title} (2027) – Expected Release Date, Cast &amp; Where to Watch
          </h1>

          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">{item.synopsis}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5 text-amber-300">
              <CalendarClock className="h-4 w-4" /> {item.expectedDate}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-slate-400" /> {item.cast.length} announced cast
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-400" /> Most anticipated
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/search?q=${encodeURIComponent(item.searchQuery)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
            >
              <Search className="h-3.5 w-3.5" /> Find it on MovieVerse Pro
            </Link>
            <Link
              href="/where-to-watch"
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
            >
              Where to watch by country
            </Link>
          </div>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 lg:col-span-2">
          <h2 className="text-lg font-bold text-white sm:text-xl">Release date &amp; production</h2>
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Release date</dt>
              <dd className="mt-1 font-semibold text-amber-300">{item.expectedDate}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Studio</dt>
              <dd className="mt-1 font-semibold text-slate-200">{item.studio}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Franchise</dt>
              <dd className="mt-1 font-semibold text-slate-200">{item.franchise}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Status</dt>
              <dd className="mt-1 font-semibold text-slate-200">
                {item.dateConfirmed ? 'Date confirmed' : 'Date expected — not final'}
              </dd>
            </div>
          </dl>
          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-bold text-white">Genres</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-bold text-white">Cast</h3>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-slate-300 sm:grid-cols-2">
              {item.cast.map((name) => (
                <li key={name} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> {name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-3 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">Where to watch in 2027</h2>
          <p className="text-xs leading-relaxed text-slate-400">
            The film releases in cinemas first. Country-specific streaming, rent and buy pages will be linked here as
            soon as providers are announced.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {WATCH_COUNTRIES.map((country) => (
              <Link
                key={country.code}
                href={`/where-to-watch/${country.slug}`}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-all hover:border-brand-500/40 hover:text-white"
              >
                {country.name}
              </Link>
            ))}
          </div>
        </aside>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">{item.title} — FAQ</h2>
        <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-[#14151c]">
          {item.faq.map((faq) => (
            <details key={faq.q} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
                {faq.q}
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-brand-400 transition-transform group-open:rotate-90" />
              </summary>
              <p className="pt-2.5 text-xs leading-relaxed text-slate-400 sm:text-sm">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">More 2027 upcoming movies</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_2027.filter((other) => other.slug !== item.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/upcoming-2027/${other.slug}`}
              className="rounded-2xl border border-white/10 bg-[#14151c] p-4 transition-all hover:border-brand-500/40 hover:bg-[#191a24]"
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-400">2027</span>
              <span className="mt-1 block text-sm font-black text-white">{other.title}</span>
              <span className="mt-0.5 block text-[11px] text-slate-400">{other.expectedDate}</span>
            </Link>
          ))}
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <Film className="h-3.5 w-3.5" /> Dates labelled “Expected Release Date” are not studio-confirmed.
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 font-semibold text-slate-400 hover:text-white"
        >
          Data via TMDB <ExternalLink className="h-3 w-3" />
        </a>
      </p>
    </main>
  );
}
